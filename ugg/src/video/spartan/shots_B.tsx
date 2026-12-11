import React from 'react';
// Builder group B: chapters "steal/hunger" (s..), "laconic" (l..) and "Orthia" (o..). Every key = shot id from shots.json.
import {BG, T, Label, RedX, Arrow, Krog, Word, Roman, Bubble, Sym, At, Pop, Fire, Laurel, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import type {RomanKind} from '../kit';
import {Baby, Fox, Broth, Bread, Altar, RED, BRONZE, FOX, STONE} from './props';

const LW = 8;
const GOLD = '#E8B923';
const GREEN = '#3E8E3E';
const STEEL = '#BFC5C9';
const WOOD = '#8A5A34';
const SEA = '#7EC8E3';
const LAND = '#CDB57A';
const TEAR = '#7EC8E3';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// head-local point (KrogFlat Head coords) -> KrogFlat viewBox
const hv = (vx: number, vy: number): [number, number] => [352 + (vx - 352) * 1.32, 286 + (vy - 286) * 1.32 + 50];
const kh = (x: number, y: number, h: number, vx: number, vy: number, flip = false) => {
	const [a, b] = hv(vx, vy);
	return kp(x, y, h, a, b, flip);
};
// rotate/scale a child around its bottom centre, bottom centre placed at (x,y)
const Base: React.FC<{x: number; y: number; rot?: number; s?: number; children: React.ReactNode}> = ({x, y, rot = 0, s = 1, children}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>{children}</div>
);
const Svg: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);
// full-frame svg layer
const Layer: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

// Krog in this chapter: always the Spartan cloak, no hat.
const S = (p: KrogFlatProps = {}): KrogFlatProps => ({costume: 'spartan', ...p});

// Krog + svg overlay in KrogFlat Head coords (eyes 330,184 / 374,184, dome top 352,118, mouth ~355,250)
const HEAD_D = 'M290,200 C284,150 312,118 352,118 C394,118 420,148 418,192 C426,210 434,228 428,248 C418,274 386,284 352,284 C314,284 284,274 278,250 C272,232 282,216 290,200 Z';
const KX: React.FC<{x: number; y: number; h: number; p?: KrogFlatProps; talk?: boolean; head?: React.ReactNode}> = ({x, y, h, p = {}, talk, head}) => {
	const w = (h * 600) / 700;
	return (
		<>
			<Krog x={x} y={y} h={h} p={p} talk={talk} />
			{head && (
				<div style={{position: 'absolute', left: x - w / 2, top: y - (h * 665) / 700, width: w, height: h}}>
					<svg viewBox="0 0 600 700" width="100%" height="100%" style={{overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
						<g transform={p.flip ? 'translate(600 0) scale(-1 1)' : undefined}>
							<g transform="translate(0 50) translate(352 286) scale(1.32) translate(-352 -286)">{head}</g>
						</g>
					</svg>
				</div>
			)}
		</>
	);
};

// Roman figure placed by feet, with optional overlay drawn in the Roman's own 200x300 viewBox (before flip)
type RP = {kind?: RomanKind; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'; eyes?: 'dot' | 'x' | 'wide' | 'angry'; flip?: boolean; arm?: 'up' | 'down' | 'out' | 'stab'; run?: boolean};
const RX: React.FC<{x: number; y: number; h: number; r: RP; over?: React.ReactNode; back?: React.ReactNode}> = ({x, y, h, r, over, back}) => {
	const s = h / 300;
	const box: React.CSSProperties = {position: 'absolute', left: x - 100 * s, top: y - h, width: 200 * s, height: h};
	const layer = (c: React.ReactNode) => (
		<div style={box}>
			<svg viewBox="0 0 200 300" width="100%" height="100%" style={{overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
				<g transform={r.flip ? 'translate(200 0) scale(-1 1)' : undefined}>{c}</g>
			</svg>
		</div>
	);
	return (
		<>
			{back && layer(back)}
			<div style={box}>
				<Roman {...r} h={h} />
			</div>
			{over && layer(over)}
		</>
	);
};
// screen point of a Roman viewBox point
const rp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const s = h / 300;
	return [x - 100 * s + (flip ? 200 - vx : vx) * s, y - h + vy * s];
};

const Notes: React.FC<{s?: number}> = ({s = 1}) => (
	<div style={{fontFamily: HAND, fontSize: 110 * s, color: INK, lineHeight: 1}}>♪</div>
);

const Star: React.FC<{s?: number; fill?: string}> = ({s = 1, fill = '#FFD23F'}) => (
	<Svg w={80 * s} h={80 * s} vb="-40 -40 80 80">
		<path d="M0,-34 L10,-11 L34,-9 L16,7 L21,32 L0,19 L-21,32 L-16,7 L-34,-9 L-10,-11 Z" fill={fill} stroke={INK} strokeWidth={5} />
	</Svg>
);

const Tear: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={80 * s} h={112 * s} vb="0 0 80 112">
		<path d="M40,4 C58,40 74,60 74,78 C74,98 58,108 40,108 C22,108 6,98 6,78 C6,60 22,40 40,4 Z" fill={TEAR} stroke={INK} strokeWidth={6} />
		<path d="M22,74 C22,64 26,58 30,54" fill="none" stroke="#fff" strokeWidth={6} />
	</Svg>
);

const EmptyBowl: React.FC<{w?: number}> = ({w = 500}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 500 250">
		<path d="M20,90 C30,250 470,250 480,90 Z" fill={WOOD} stroke={INK} strokeWidth={LW} />
		<ellipse cx={250} cy={90} rx={230} ry={46} fill="#5E3A1E" stroke={INK} strokeWidth={LW} />
		<path d="M120,100 C180,120 320,120 380,100" fill="none" stroke="#4A2E18" strokeWidth={5} />
	</Svg>
);

// giant spoon, bowl on the left
const Spoon: React.FC<{w?: number}> = ({w = 1200}) => (
	<Svg w={w} h={w * 0.55} vb="0 0 1200 660">
		<path d="M560,330 L1160,600" stroke={INK} strokeWidth={76} />
		<path d="M560,330 L1160,600" stroke={STEEL} strokeWidth={56} />
		<ellipse cx={360} cy={280} rx={250} ry={150} fill={STEEL} stroke={INK} strokeWidth={10} />
		<ellipse cx={350} cy={266} rx={196} ry={104} fill="#A5ADB2" stroke={INK} strokeWidth={5} />
		<path d="M220,200 C260,180 300,176 330,178" fill="none" stroke="#fff" strokeWidth={10} />
	</Svg>
);
const SmallSpoon: React.FC<{h?: number; rot?: number}> = ({h = 200}) => (
	<Svg w={h * 0.3} h={h} vb="0 0 60 200">
		<path d="M30,60 V196" stroke={INK} strokeWidth={16} />
		<path d="M30,60 V196" stroke={STEEL} strokeWidth={7} />
		<ellipse cx={30} cy={34} rx={24} ry={32} fill={STEEL} stroke={INK} strokeWidth={6} />
	</Svg>
);

const Rattle: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={100 * s} h={180 * s} vb="0 0 100 180">
		<path d="M50,90 V172" stroke={INK} strokeWidth={22} />
		<path d="M50,90 V172" stroke={GOLD} strokeWidth={10} />
		<circle cx={50} cy={50} r={42} fill="#E0457B" stroke={INK} strokeWidth={7} />
		<circle cx={36} cy={40} r={7} fill="#fff" />
		<circle cx={62} cy={60} r={6} fill="#fff" />
	</Svg>
);

const Hook: React.FC<{h?: number}> = ({h = 700}) => (
	<Svg w={h * 0.5} h={h} vb="0 0 350 700">
		<path d="M230,0 V420" stroke={INK} strokeWidth={6} />
		<path d="M230,400 V520 C230,680 50,680 50,540 L50,500" fill="none" stroke={INK} strokeWidth={40} />
		<path d="M230,400 V520 C230,680 50,680 50,540 L50,500" fill="none" stroke={STEEL} strokeWidth={24} />
		<path d="M50,470 L22,540 L60,530 Z" fill={STEEL} stroke={INK} strokeWidth={7} />
		<rect x={210} y={380} width={40} height={30} rx={8} fill={STEEL} stroke={INK} strokeWidth={7} />
	</Svg>
);

const Check: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={300 * s} h={260 * s} vb="0 0 300 260">
		<path d="M30,140 L110,220 L270,40" fill="none" stroke={INK} strokeWidth={58} />
		<path d="M30,140 L110,220 L270,40" fill="none" stroke={GREEN} strokeWidth={36} />
	</Svg>
);

const Panel: React.FC<{w: number; h: number; children: React.ReactNode; rot?: number}> = ({w, h, children}) => (
	<div style={{width: w, height: h, background: '#FFFDF4', border: `10px solid ${INK}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20}}>{children}</div>
);

// writing desk with unrolled scroll (doodle of a boy with a fox)
const Desk: React.FC<{w?: number}> = ({w = 1000}) => (
	<Svg w={w} h={w * 0.3} vb="0 0 1000 300">
		<rect x={60} y={40} width={880} height={260} fill="#B5652B" stroke={INK} strokeWidth={LW} />
		<rect x={20} y={10} width={960} height={40} rx={8} fill="#C8834A" stroke={INK} strokeWidth={LW} />
		<path d="M140,90 H860 M140,250 H860" stroke={INK} strokeWidth={5} />
	</Svg>
);
const DoodleScroll: React.FC<{w?: number}> = ({w = 420}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 420 210">
		<path d="M30,20 H390 V190 H30 Z" fill="#FFFDF4" stroke={INK} strokeWidth={7} />
		<rect x={6} y={10} width={34} height={190} rx={17} fill="#E9D8A6" stroke={INK} strokeWidth={6} />
		<rect x={380} y={10} width={34} height={190} rx={17} fill="#E9D8A6" stroke={INK} strokeWidth={6} />
		{/* stick boy */}
		<circle cx={150} cy={70} r={22} fill="none" stroke={INK} strokeWidth={5} />
		<path d="M150,92 V140 M150,140 L132,176 M150,140 L168,176 M150,108 L124,126 M150,108 L176,126" stroke={INK} strokeWidth={5} fill="none" />
		<path d="M128,100 C120,140 180,140 172,100 Z" fill={RED} stroke={INK} strokeWidth={4} />
		{/* little fox head */}
		<path d="M230,150 L240,118 L252,136 L268,118 L276,150 C270,170 236,170 230,150 Z" fill={FOX} stroke={INK} strokeWidth={4} />
		<path d="M290,150 C320,150 330,120 316,104" fill="none" stroke={FOX} strokeWidth={10} />
	</Svg>
);
const Quill: React.FC<{h?: number}> = ({h = 260}) => (
	<Svg w={h * 0.4} h={h} vb="0 0 100 260">
		<path d="M50,250 C40,170 30,80 70,6 C90,60 80,170 50,250 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
		<path d="M50,250 C56,170 62,90 70,10" fill="none" stroke={INK} strokeWidth={4} />
	</Svg>
);

// red cloak lump on the floor with a fox inside
const CloakLump: React.FC<{w?: number}> = ({w = 1000}) => (
	<Svg w={w} h={w * 0.62} vb="0 0 1000 620">
		{/* tail out of the right side */}
		<path d="M760,540 C880,560 990,480 960,360 C940,300 880,300 870,340 C900,400 860,470 760,470 Z" fill={FOX} stroke={INK} strokeWidth={LW} />
		<path d="M960,360 C940,300 880,300 870,340 C890,350 930,350 960,360 Z" fill="#FFF4E0" stroke={INK} strokeWidth={6} />
		{/* ears out of the top */}
		<path d="M400,210 L420,90 L480,190 Z M540,190 L600,86 L610,210 Z" fill={FOX} stroke={INK} strokeWidth={LW} />
		<path d="M420,190 L428,130 L458,186 Z M560,186 L594,128 L598,190 Z" fill="#FFF4E0" />
		{/* cloak */}
		<path d="M80,610 C60,480 140,330 280,250 C380,190 620,170 740,240 C860,310 930,470 920,610 Z" fill={RED} stroke={INK} strokeWidth={LW} />
		<path d="M300,600 C300,480 340,380 400,320 M560,610 C560,480 580,380 620,300 M740,600 C760,500 740,420 700,360" fill="none" stroke="#8E2420" strokeWidth={9} />
		<path d="M80,610 H920" stroke={INK} strokeWidth={LW} />
		{/* peeking eyes in a dark fold */}
		<path d="M430,250 C470,236 540,236 580,250 C540,270 470,270 430,250 Z" fill="#3A1A16" stroke={INK} strokeWidth={6} />
		<circle cx={480} cy={252} r={8} fill="#fff" />
		<circle cx={530} cy={252} r={8} fill="#fff" />
	</Svg>
);

const ScratchMarks: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={160 * s} h={160 * s} vb="0 0 160 160">
		{[0, 1, 2].map((i) => <path key={i} d={`M${30 + i * 40},20 C${40 + i * 40},70 ${50 + i * 40},100 ${40 + i * 40},140`} fill="none" stroke={INK} strokeWidth={9} />)}
	</Svg>
);

const ShakeLines: React.FC<{w?: number; h?: number}> = ({w = 400, h = 300}) => (
	<Svg w={w} h={h} vb="0 0 400 300">
		<path d="M30,40 C0,110 0,190 30,260 M70,70 C50,120 50,180 70,230 M370,40 C400,110 400,190 370,260 M330,70 C350,120 350,180 330,230" fill="none" stroke={INK} strokeWidth={9} />
	</Svg>
);

const ThumbDown: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={260 * s} h={300 * s} vb="0 0 260 300">
		<path d="M110,170 L110,286 C110,300 150,300 150,286 L150,170 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<rect x={40} y={20} width={190} height={170} rx={50} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M70,60 H200 M70,100 H200 M70,140 H190" stroke={INK} strokeWidth={6} />
		<rect x={-30} y={30} width={80} height={150} rx={12} fill="#7FA7C9" stroke={INK} strokeWidth={LW} />
	</Svg>
);

// long stone table seen from the front
const LongTable: React.FC<{w?: number}> = ({w = 1600}) => (
	<Svg w={w} h={220} vb={`0 0 ${w} 220`}>
		<path d={`M80,120 V214 M${w - 80},120 V214`} stroke={INK} strokeWidth={60} />
		<path d={`M80,120 V214 M${w - 80},120 V214`} stroke={STONE} strokeWidth={44} />
		<rect x={0} y={0} width={w} height={60} rx={10} fill={STONE} stroke={INK} strokeWidth={LW} />
		<rect x={20} y={60} width={w - 40} height={80} fill="#B8B09E" stroke={INK} strokeWidth={LW} />
	</Svg>
);
const Pot: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 300 240">
		{[100, 150, 200].map((x) => <path key={x} d={`M${x},90 c-14,-20 14,-30 0,-50 c-14,-20 14,-30 0,-40`} fill="none" stroke="#7FA05A" strokeWidth={8} />)}
		<path d="M30,100 C10,240 290,240 270,100 Z" fill="#2E2A28" stroke={INK} strokeWidth={LW} />
		<ellipse cx={150} cy={100} rx={130} ry={24} fill="#1A1614" stroke={INK} strokeWidth={LW} />
		<path d="M30,130 C0,130 0,160 24,164 M270,130 C300,130 300,160 276,164" fill="none" stroke={INK} strokeWidth={8} />
	</Svg>
);

// Peloponnese / southern Greece cartoon map
const GreeceMap: React.FC<{w?: number}> = ({w = 1240}) => {
	const main = 'M-10,-10 H1010 V150 C950,160 900,172 864,204 C842,240 826,276 806,300 C790,270 776,236 756,212 C724,186 684,178 650,178 C616,178 592,186 580,198 L556,196 C530,176 470,166 410,166 C350,164 300,172 262,186 C226,174 160,154 100,154 C60,154 20,160 -10,166 Z';
	const pelo = 'M560,200 C600,215 625,240 650,262 C690,285 730,300 770,318 C750,340 700,338 668,326 C650,322 640,330 640,345 C650,400 680,450 700,510 C715,560 725,610 735,660 C705,680 670,660 655,620 C640,580 620,545 600,535 C580,545 570,590 560,630 C552,660 540,690 525,692 C500,690 495,650 490,610 C485,570 470,545 450,540 C428,545 418,580 405,620 C395,650 380,670 362,665 C335,640 315,600 300,560 C290,520 270,480 240,450 C210,420 180,400 175,370 C172,340 185,320 180,290 C175,260 165,235 160,215 C200,205 240,215 280,212 C340,206 400,210 460,205 C510,200 535,196 560,200 Z';
	const kythera = 'M748,690 C758,676 784,676 788,690 C784,704 758,706 748,690 Z';
	const lands = [main, pelo, kythera];
	return (
		<Svg w={w} h={w * 0.72} vb="0 0 1000 720">
			<defs>
				<clipPath id="grB"><rect x={4} y={4} width={992} height={712} rx={24} /></clipPath>
			</defs>
			<g clipPath="url(#grB)">
				<rect x={0} y={0} width={1000} height={720} fill={SEA} />
				{lands.map((d, i) => <path key={'s' + i} d={d} fill="none" stroke={INK} strokeWidth={14} />)}
				{lands.map((d, i) => <path key={'f' + i} d={d} fill={LAND} />)}
				{/* Laconia tinted (clipped to the land) */}
				<defs><clipPath id="peloB"><path d={pelo} /></clipPath></defs>
				<g clipPath="url(#peloB)">
					<path d="M540,360 L800,360 L800,720 L470,720 L500,560 Z" fill="#E09A6A" />
					<path d="M540,360 L500,560 L470,720" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="14 10" />
				</g>
				{/* re-draw the coast on top of the tint */}
				<path d={pelo} fill="none" stroke={INK} strokeWidth={7} />
			</g>
			<rect x={4} y={4} width={992} height={712} rx={24} fill="none" stroke={INK} strokeWidth={10} />
		</Svg>
	);
};
const Pin: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={80 * s} h={120 * s} vb="0 0 80 120">
		<path d="M40,116 C30,80 6,64 6,40 C6,18 22,4 40,4 C58,4 74,18 74,40 C74,64 50,80 40,116 Z" fill={RED} stroke={INK} strokeWidth={7} />
		<circle cx={40} cy={40} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
	</Svg>
);

const Scribble: React.FC<{w?: number; lines?: number}> = ({w = 500, lines = 5}) => (
	<Svg w={w} h={lines * 46} vb={`0 0 500 ${lines * 46}`}>
		{Array.from({length: lines}, (_, i) => (
			<path key={i} d={`M10,${24 + i * 46} c20,-24 30,24 50,0 c20,-24 30,24 50,0 c20,-24 30,24 50,0 c20,-24 30,24 50,0 c20,-24 30,24 50,0 c20,-24 30,24 50,0 c20,-24 30,24 50,0 ${i % 2 ? '' : 'c20,-24 30,24 50,0 c20,-24 30,24 50,0'}`} fill="none" stroke={INK} strokeWidth={6} />
		))}
	</Svg>
);

// podium with three steps
const Podium: React.FC = () => (
	<Svg w={900} h={330} vb="0 0 900 330">
		<rect x={300} y={10} width={300} height={320} fill="#FFFDF4" stroke={INK} strokeWidth={LW} />
		<rect x={20} y={130} width={280} height={200} fill="#E9E1C8" stroke={INK} strokeWidth={LW} />
		<rect x={600} y={190} width={280} height={140} fill="#E9E1C8" stroke={INK} strokeWidth={LW} />
		<text x={160} y={260} textAnchor="middle" fontFamily={BIG} fontSize={110} fill="#9AA3AA" stroke={INK} strokeWidth={4} paintOrder="stroke">2</text>
		<text x={740} y={290} textAnchor="middle" fontFamily={BIG} fontSize={90} fill="#B5652B" stroke={INK} strokeWidth={4} paintOrder="stroke">3</text>
		<text x={450} y={200} textAnchor="middle" fontFamily={BIG} fontSize={140} fill={GOLD} stroke={INK} strokeWidth={5} paintOrder="stroke">1ST</text>
	</Svg>
);
const Medal: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={70 * s} h={100 * s} vb="0 0 70 100">
		<path d="M20,0 L35,40 L50,0" fill="none" stroke="#2D6CC0" strokeWidth={10} />
		<circle cx={35} cy={66} r={26} fill={GOLD} stroke={INK} strokeWidth={6} />
	</Svg>
);

// banner scroll (title card)
const BannerScroll: React.FC<{w?: number; children?: React.ReactNode}> = ({w = 1400, children}) => (
	<div style={{position: 'relative', width: w, height: w * 0.32}}>
		<svg width={w} height={w * 0.32} viewBox="0 0 1400 448" style={{position: 'absolute', overflow: 'visible'}} strokeLinejoin="round">
			<path d="M120,60 C400,30 1000,90 1280,60 V390 C1000,420 400,360 120,390 Z" fill="#F3E2B3" stroke={INK} strokeWidth={10} />
			<rect x={60} y={30} width={90} height={390} rx={45} fill="#E0C887" stroke={INK} strokeWidth={10} />
			<rect x={1250} y={30} width={90} height={390} rx={45} fill="#E0C887" stroke={INK} strokeWidth={10} />
			<path d="M105,30 V420 M1295,30 V420" stroke="#B8975A" strokeWidth={6} />
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
	</div>
);

// rolled letter held in a hand (small, vertical)
const RolledLetter: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={170 * s} h={220 * s} vb="0 0 170 220">
		<path d="M30,20 H150 V200 H30 Z" fill="#FFFDF4" stroke={INK} strokeWidth={7} />
		<path d="M54,60 H126 M54,90 H126 M54,120 H110 M54,150 H120" stroke={INK} strokeWidth={5} />
		<rect x={14} y={6} width={150} height={28} rx={14} fill="#E9D8A6" stroke={INK} strokeWidth={6} />
		<rect x={14} y={188} width={150} height={28} rx={14} fill="#E9D8A6" stroke={INK} strokeWidth={6} />
		<circle cx={120} cy={176} r={14} fill={RED} stroke={INK} strokeWidth={5} />
	</Svg>
);

// Spartan soldier seen from behind (vb 200x300, like Roman)
const SpartanBack: React.FC<{h?: number}> = ({h = 760}) => {
	const s = h / 300;
	return (
		<Svg w={200 * s} h={h} vb="0 0 200 300">
			<path d="M80,260 L78,292 M120,260 L122,292" stroke={INK} strokeWidth={10} />
			<ellipse cx={74} cy={292} rx={14} ry={7} fill={F.skin} stroke={INK} strokeWidth={5} />
			<ellipse cx={126} cy={292} rx={14} ry={7} fill={F.skin} stroke={INK} strokeWidth={5} />
			<path d="M58,200 C40,230 40,250 46,268 M142,200 C160,230 160,250 154,268" fill="none" stroke={INK} strokeWidth={22} />
			<path d="M58,200 C40,230 40,250 46,268 M142,200 C160,230 160,250 154,268" fill="none" stroke={F.skin} strokeWidth={10} />
			<path d="M60,176 C46,230 46,272 100,274 C154,272 154,230 140,176 C128,162 72,162 60,176 Z" fill={RED} stroke={INK} strokeWidth={LW} />
			<path d="M84,176 C80,210 78,240 76,268 M116,176 C120,210 122,240 124,268" fill="none" stroke="#8E2420" strokeWidth={4} />
			<rect x={88} y={150} width={24} height={20} fill={F.skin} stroke={INK} strokeWidth={5} />
			<path d="M42,120 C36,46 164,46 158,120 L158,160 C130,170 70,170 42,160 Z" fill={BRONZE} stroke={INK} strokeWidth={6} />
			<path d="M92,22 C92,10 108,10 108,22 L112,74 L88,74 Z" fill="#C8202A" stroke={INK} strokeWidth={5} />
			<path d="M60,150 C90,158 110,158 140,150" fill="none" stroke={INK} strokeWidth={4} />
		</Svg>
	);
};

// small temple (Artemis Orthia) with wooden statue
const Temple: React.FC<{w?: number}> = ({w = 1000}) => (
	<Svg w={w} h={w * 0.72} vb="0 0 1000 720">
		<path d="M60,150 L500,20 L940,150 Z" fill={STONE} stroke={INK} strokeWidth={LW} />
		<rect x={60} y={150} width={880} height={60} fill={STONE} stroke={INK} strokeWidth={LW} />
		{/* dark inside */}
		<rect x={120} y={210} width={760} height={430} fill="#8C8170" stroke={INK} strokeWidth={6} />
		{/* wooden statue (xoanon) */}
		<g transform="translate(500 0)">
			<path d="M-60,640 L-48,400 C-48,360 48,360 48,400 L60,640 Z" fill="#A9773F" stroke={INK} strokeWidth={7} />
			<circle cx={0} cy={330} r={46} fill="#A9773F" stroke={INK} strokeWidth={7} />
			<circle cx={-16} cy={326} r={6} fill={INK} />
			<circle cx={16} cy={326} r={6} fill={INK} />
			<path d="M-36,440 H36 M-40,500 H40 M-44,560 H44" stroke="#6B4226" strokeWidth={6} />
			<path d="M-48,420 L-86,470 M48,420 L86,470" stroke={INK} strokeWidth={22} />
			<path d="M-48,420 L-86,470 M48,420 L86,470" stroke="#A9773F" strokeWidth={10} />
		</g>
		{/* columns */}
		{[150, 330, 670, 850].map((x) => (
			<g key={x}>
				<rect x={x - 40} y={210} width={80} height={430} fill={STONE} stroke={INK} strokeWidth={LW} />
				<path d={`M${x - 14},224 V626 M${x + 14},224 V626`} stroke={INK} strokeWidth={4} />
			</g>
		))}
		<rect x={30} y={640} width={940} height={40} fill={STONE} stroke={INK} strokeWidth={LW} />
		<rect x={0} y={680} width={1000} height={40} fill={STONE} stroke={INK} strokeWidth={LW} />
	</Svg>
);

const BigRock: React.FC<{w?: number}> = ({w = 900}) => (
	<Svg w={w} h={w * 0.52} vb="0 0 900 470">
		<path d="M20,466 C0,330 60,150 200,70 C300,20 420,10 520,30 C680,50 820,150 870,300 C895,380 890,440 880,466 Z" fill={F.rock} stroke={INK} strokeWidth={10} />
		<path d="M160,190 l60,-30 M640,120 l60,40 M720,330 l70,-14" stroke="#7E7A73" strokeWidth={9} />
	</Svg>
);

const SubtitleDots: React.FC = () => <Sym kind="dots" s={0.9} />;

// ---------------- shots ----------------
export const SHOTS_B: Record<string, React.FC> = {
	// "Rule three. Be hungry."
	s01_1: () => (
		<BG>
			<Word text="3" x={620} y={600} size={560} big color={RED} />
			<Base x={1260} y={860}><EmptyBowl w={560} /></Base>
			<Pop at={6} x={1260} y={560}><Word text="empty" x={0} y={0} size={70} /></Pop>
			<T text="RULE 3: BE HUNGRY" y={130} size={110} />
		</BG>
	),
	// "The boys were fed too little on purpose,"
	s01_2: () => (
		<BG>
			<At x={1020} y={470}><Spoon w={1250} /></At>
			<At x={745} y={432}>
				<Svg w={70} h={70} vb="0 0 70 70"><circle cx={35} cy={35} r={28} fill="#7FB069" stroke={INK} strokeWidth={6} /><circle cx={26} cy={26} r={6} fill="#fff" /></Svg>
			</At>
			<Base x={760} y={1030}><EmptyBowl w={260} /></Base>
			<Label text="serving: one pea" x={1240} y={830} size={76} />
			<At x={960} y={640} rot={-136}><Arrow w={330} /></At>
			<T text="DINNER" y={110} size={110} />
		</BG>
	),
	// "so they would learn to steal food."
	s01_3: () => {
		const h = 760;
		const x = 900;
		const [mx, my] = rp(x, 1070, h, 100, 150);
		return (
			<BG>
				<Base x={x + 210} y={900} rot={-70}><Bread w={260} /></Base>
				<RX x={x} y={1070} h={h} r={{kind: 'spartanBoy', mouth: 'o', eyes: 'dot'}} />
				<At x={mx + 190} y={my - 110}><Notes /></At>
				<At x={mx + 300} y={my - 230}><Notes s={0.8} /></At>
				<At x={x - 420} y={900}><Sym kind="motion" s={1} /></At>
			</BG>
		);
	},
	// KROG: "Krog already pro."
	s02_1: () => {
		const x = 820, y = 1560, h = 1520;
		const [bx, by] = kp(x, y, h, 250, 420);
		const [tx] = kp(x, y, h, 612, 352);
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={S({right: 'thumb', mouth: 'smirk', eyes: 'side'})} />
				<Base x={bx} y={by + 40} rot={-60}><Bread w={360} /></Base>
				<Layer>
					<path d={`M${bx - 170},${by + 70} C${bx - 80},${by + 40} ${bx + 60},${by + 30} ${bx + 170},${by + 50} L${bx + 190},1090 L${bx - 190},1090 Z`} fill={RED} stroke={INK} strokeWidth={8} />
				</Layer>
				<Word text="PRO" x={Math.min(tx, 1640)} y={330} size={200} big color={GOLD} />
			</BG>
		);
	},
	// KROG: "Krog steal since birth."
	s02_2: () => (
		<BG>
			<At x={960} y={470}>
				<div style={{width: 720, height: 560, background: GOLD, border: `10px solid ${INK}`, borderRadius: 18, padding: 34, boxSizing: 'border-box'}}>
					<div style={{width: '100%', height: '100%', background: '#CFE7F2', border: `8px solid ${INK}`, position: 'relative'}}>
						<div style={{position: 'absolute', left: 90, top: 150}}><Baby w={420} /></div>
						<div style={{position: 'absolute', left: 330, top: 120, transform: 'rotate(30deg)'}}><Rattle s={1.1} /></div>
					</div>
				</div>
			</At>
			<At x={960} y={900}>
				<div style={{padding: '14px 40px', background: '#FFFDF4', border: `8px solid ${INK}`, borderRadius: 14, fontFamily: HAND, fontSize: 84, color: INK}}>AGE ZERO: STEALING</div>
			</At>
		</BG>
	),
	// "But here is the catch."
	s03_1: () => (
		<BG>
			<div style={{position: 'absolute', left: 1080, top: -20}}><Hook h={760} /></div>
			<Base x={1185} y={790} rot={8}><Bread w={260} /></Base>
			<RX x={600} y={1060} h={420} r={{kind: 'spartanBoy', mouth: 'smile', eyes: 'wide'}} />
			<At x={360} y={960}><Sym kind="motion" s={0.7} /></At>
			<T text="THE CATCH" x={560} y={200} size={120} />
		</BG>
	),
	// "Stealing was fine. Getting caught was the crime."
	s03_2: () => (
		<BG>
			<At x={560} y={580}>
				<Panel w={700} h={700}>
					<div style={{fontFamily: HAND, fontSize: 100, color: INK}}>STEALING</div>
					<Check s={1.1} />
					<div style={{fontFamily: BIG, fontSize: 110, color: GREEN, WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>OK</div>
				</Panel>
			</At>
			<At x={1360} y={580}>
				<Panel w={700} h={700}>
					<div style={{fontFamily: HAND, fontSize: 100, color: INK}}>CAUGHT</div>
					<RedX w={280} h={280} />
					<div style={{fontFamily: BIG, fontSize: 110, color: '#C8202A', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>NO</div>
				</Panel>
			</At>
		</BG>
	),
	// "You were punished, not for theft, but for being bad at it."
	s03_3: () => {
		const eh = 820, ex = 600;
		const [hx, hy] = rp(ex, 1070, eh, 205, 190);
		return (
			<BG>
				<Layer>
					<path d={`M${hx},${hy} L${hx + 230},${hy - 260}`} stroke={INK} strokeWidth={26} />
					<path d={`M${hx},${hy} L${hx + 230},${hy - 260}`} stroke={WOOD} strokeWidth={12} />
				</Layer>
				<RX x={ex} y={1070} h={eh} r={{kind: 'elder', arm: 'out', mouth: 'x', eyes: 'dot'}} />
				<Base x={1530} y={960} rot={-60}><Bread w={220} /></Base>
				<RX x={1350} y={1070} h={600} r={{kind: 'spartanBoy', mouth: 'flat', eyes: 'wide'}} />
				<At x={1600} y={370} rot={6}>
					<div style={{padding: '14px 30px', background: '#FFFDF4', border: `7px solid ${INK}`, borderRadius: 10, fontFamily: HAND, fontSize: 60, color: INK, textAlign: 'center', lineHeight: 1.05}}>stealth:<br /><span style={{color: '#C8202A', fontSize: 100}}>F</span></div>
				</At>
				<T text="BAD AT STEALING" x={820} y={110} size={100} />
			</BG>
		);
	},
	// KROG: "Krog never caught. Krog just look innocent. Krog sweat."
	s04_1: () => {
		const x = 860, y = 1700, h = 1520;
				const [sx, sy] = kh(x, y, h, 300, 140);
		return (
			<BG>
				<Base x={x + 470} y={1090} rot={50}><Bread w={300} /></Base>
				<Krog x={x} y={y} h={h} talk p={S({right: 'hang', mouth: 'o', eyes: 'up'})} />
				<At x={1600} y={560} rot={-30}><Bread w={240} /></At>
				<At x={1600} y={380}><Svg w={140} h={120} vb="0 0 140 120"><path d="M20,10 V90 M70,0 V70 M120,10 V90" stroke={INK} strokeWidth={8} /></Svg></At>
				<At x={330} y={470}><Notes s={1.1} /></At>
				<At x={200} y={320}><Notes s={0.8} /></At>
				<Pop at={118} x={sx - 60} y={sy + 20}><Sym kind="sweat" s={0.9} /></Pop>
			</BG>
		);
	},
	// "Plutarch tells of a boy who stole a young fox"
	s05_1: () => {
		const h = 760, x = 760;
		const [hx, hy] = rp(x, 990, h, 205, 190);
		return (
			<BG>
				<RX x={x} y={990} h={h} r={{kind: 'historian', arm: 'out', mouth: 'smile', eyes: 'dot'}} />
				<Base x={960} y={1080}><Desk w={1040} /></Base>
				<Base x={1220} y={790}><DoodleScroll w={460} /></Base>
				<Base x={hx + 10} y={hy + 30} rot={25}><Quill h={220} /></Base>
				<T text="PLUTARCH" x={760} y={120} size={110} />
			</BG>
		);
	},
	// "and hid it under his cloak."
	s05_2: () => (
		<BG>
			<Base x={940} y={1030}><CloakLump w={1060} /></Base>
			<T text="WHAT FOX?" y={140} size={130} />
		</BG>
	),
	// "Questioned, he denied everything, while the fox clawed at him."
	s05_3: () => {
		const bx = 1180, bh = 540;
		const [cx, cy] = rp(bx, 1060, bh, 100, 215);
		return (
			<BG>
				<RX x={620} y={1060} h={600} r={{kind: 'elder', arm: 'out', mouth: 'x', eyes: 'angry'}} />
				<Base x={bx + 130} y={1050} rot={30}>
					<Svg w={90} h={150} vb="0 0 90 150"><path d="M30,150 C0,100 10,30 50,6 C90,30 80,100 60,150 Z" fill={FOX} stroke={INK} strokeWidth={7} /><path d="M50,6 C40,20 38,30 40,40 C50,36 60,36 66,30 Z" fill="#FFF4E0" /></Svg>
				</Base>
				<RX x={bx} y={1060} h={bh} r={{kind: 'spartanBoy', mouth: 'flat', eyes: 'dot'}} />
				<At x={cx} y={cy}><ShakeLines w={440} h={300} /></At>
				<At x={cx + 340} y={cy - 60}><ScratchMarks s={0.8} /></At>
				<At x={bx + 300} y={430}><Sym kind="stars" s={0.8} /></At>
			</BG>
		);
	},
	// KROG: "Krog not steal fox. Krog steal bread."
	s06_1: () => {
		const x = 640, y = 1720, h = 1520;
		const [fx, fy] = kp(x, y, h, 550, 84);
		const fw = 460;
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={S({right: 'fistUp', mouth: 'o', eyes: 'side'})} />
				<div style={{position: 'absolute', left: fx - (110 * fw) / 260, top: fy + 10, transform: 'rotate(8deg)', transformOrigin: '24% 0%'}}>
					<Fox w={fw} angry />
				</div>
				<Layer>
					<path d={`M${fx + 140},${fy + 120} C${fx + 220},${fy + 160} ${fx + 260},${fy + 200} ${fx + 300},${fy + 250}`} fill="none" stroke={INK} strokeWidth={5} />
				</Layer>
				<At x={fx + 360} y={fy + 300} rot={-8}>
					<div style={{padding: '10px 24px', background: '#FFFDF4', border: `6px solid ${INK}`, borderRadius: 10, fontFamily: HAND, fontSize: 58, color: INK}}>not stolen</div>
				</At>
				<At x={fx + 230} y={fy + 20}><Sym kind="vein" s={0.7} /></At>
			</BG>
		);
	},
	// KROG: "Fox bad snack."
	s06_2: () => (
		<BG>
			<At x={880} y={600}>
				<Panel w={1060} h={620}>
					<div style={{display: 'flex', alignItems: 'center', gap: 50}}>
						<div style={{border: `8px solid ${INK}`, borderRadius: 16, background: '#CFE7F2', padding: 20}}><Fox w={300} /></div>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
							<div style={{fontFamily: HAND, fontSize: 90, color: INK}}>SNACK REVIEW</div>
							<div style={{display: 'flex', gap: 8}}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} s={1.0} fill="#E9E1C8" />)}</div>
						</div>
					</div>
				</Panel>
			</At>
			<Pop at={8} x={1580} y={1010} rot={-8}><ThumbDown s={1.2} /></Pop>
			<T text="FOX: 0 STARS" x={880} y={120} size={110} />
		</BG>
	),
	// "Then dinner."
	s07_1: () => (
		<BG>
			{[300, 500, 700, 1220, 1420, 1620].map((x, i) => (
				<RX key={x} x={x} y={904} h={320} r={{kind: 'spartanBoy', mouth: i % 2 ? 'o' : 'flat', eyes: 'dot', arm: i < 3 ? 'down' : 'down', flip: i >= 3}} />
			))}
			<Base x={960} y={1060}><LongTable w={1680} /></Base>
			<Base x={960} y={852}><Pot w={300} /></Base>
		</BG>
	),
	// "The famous black broth, made of pork, blood and vinegar."
	s07_2: () => (
		<BG>
			<Base x={960} y={1040}><Broth w={900} /></Base>
			<Pop at={64} x={360} y={560}><Word text="pork" x={0} y={0} size={90} /></Pop>
			<Pop at={84} x={1560} y={520}><Word text="blood" x={0} y={0} size={90} color="#C8202A" /></Pop>
			<Pop at={100} x={1590} y={800}><Word text="vinegar" x={0} y={0} size={90} /></Pop>
			<T text="BLACK BROTH" y={110} size={120} />
		</BG>
	),
	// "The joke goes that a visitor tried it ..."
	s07_3: () => {
		const x = 760, h = 780;
		const [hx, hy] = rp(x, 1070, h, 205, 190);
		return (
			<BG>
				<RX
					x={x}
					y={1070}
					h={h}
					r={{kind: 'athenian', arm: 'out', mouth: 'x', eyes: 'wide'}}
					over={<path d="M48,122 C48,40 152,40 152,122 C150,150 140,165 120,175 C110,178 90,178 80,175 C60,165 50,150 48,122 Z" fill="#7FB069" opacity={0.45} />}
				/>
				<Base x={hx + 20} y={hy + 30} rot={40}><SmallSpoon h={230} /></Base>
				<At x={x + 210} y={430}><Sym kind="sweat" s={0.9} /></At>
				<Base x={1480} y={1070}><Broth w={420} /></Base>
				<T text="VISITOR" x={760} y={110} size={110} />
			</BG>
		);
	},
	// KROG: "Krog taste. Krog say hmm."
	s08_1: () => {
		const x = 760, y = 1040, h = 560;
		const [lx, ly] = kp(x, y, h, 70, 84);
		const [tx, ty] = kh(x, y, h, 420, 120);
		return (
			<BG>
				<Base x={1430} y={1040}><Svg w={620} h={240} vb="0 0 620 240"><rect x={60} y={40} width={50} height={200} fill={STONE} stroke={INK} strokeWidth={LW} /><rect x={510} y={40} width={50} height={200} fill={STONE} stroke={INK} strokeWidth={LW} /><rect x={10} y={10} width={600} height={50} rx={8} fill={STONE} stroke={INK} strokeWidth={LW} /></Svg></Base>
				<Base x={1430} y={815}><Pot w={260} /></Base>
				<Krog x={x} y={y} h={h} talk p={S({right: 'shrug', hold: 'bowl', left: 'fistUp', mouth: 'grin'})} />
				<Base x={lx} y={ly + 50}><SmallSpoon h={170} /></Base>
				<Pop at={58} x={tx + 160} y={ty}><Bubble text="hmm..." w={300} size={70} think tail="left" /></Pop>
			</BG>
		);
	},
	// KROG: "Krog say bleh."
	s08_2: () => {
		const x = 960, y = 1720, h = 1520;
		const [sx, sy] = kh(x, y, h, 430, 150);
		const [lx, ly] = kh(x, y, h, 270, 130);
		return (
			<BG>
				<KX
					x={x}
					y={y}
					h={h}
					talk
					p={S({mouth: 'open', eyes: 'squint', brow: 'angry'})}
					head={
						<g>
							<defs><clipPath id="sickB"><path d={HEAD_D} /></clipPath></defs>
							<rect x={260} y={100} width={190} height={200} fill="#7FB069" opacity={0.4} clipPath="url(#sickB)" />
							<path d="M338,272 C334,300 344,318 360,318 C376,318 384,300 376,272 Z" fill="#E0457B" stroke={INK} strokeWidth={5} />
							<path d="M357,280 V304" stroke="#B0305A" strokeWidth={3} />
						</g>
					}
				/>
				<At x={sx + 120} y={sy - 40}><Sym kind="sweat" s={1.0} /></At>
				<At x={lx - 200} y={ly - 80}><Sym kind="steam" s={1.3} /></At>
				<Word text="BLEH" x={1620} y={300} size={170} big color="#7FB069" rot={8} />
			</BG>
		);
	},
	// "Rule four. Say less."
	l01_1: () => (
		<BG>
			<Word text="4" x={700} y={620} size={560} big color={RED} />
			<At x={1240} y={560}>
				<Bubble text="" w={240} tail="left">
					<div style={{width: 26, height: 26, borderRadius: 13, background: INK}} />
				</Bubble>
			</At>
			<T text="RULE 4: SAY LESS" y={130} size={110} />
		</BG>
	),
	// "The region was called Laconia, which is why short speech is called laconic."
	l01_2: () => {
		const w = 1240;
		const mx = 960 - w / 2, my = 140;
		const k = w / 1000;
		const px = mx + 600 * k, py = my + 440 * k;
		return (
			<BG>
				<div style={{position: 'absolute', left: mx, top: my}}><GreeceMap w={w} /></div>
				<Pop at={4} x={px} y={py + 10}><Pin s={1.2} /></Pop>
				<Label text="LACONIA" x={px + 270} y={py - 40} size={84} />
				<Label text="Sparta" x={px - 190} y={py - 70} size={60} />
				<Pop at={106} x={px + 290} y={py + 110}><Word text="→ laconic" x={0} y={0} size={72} /></Pop>
				<Label text="Greece" x={mx + 330 * k} y={my + 80 * k} size={64} />
			</BG>
		);
	},
	// "Spartans were proud of it, and mocked anyone who talked too much."
	l01_3: () => {
		const sx = 540, sh = 780;
		return (
			<BG>
				<RX
					x={sx}
					y={1070}
					h={sh}
					r={{kind: 'spartan', mouth: 'flat', eyes: 'dot'}}
					over={
						<g>
							{[80, 120].map((ex) => (
								<g key={ex}>
									<circle cx={ex} cy={112} r={14} fill="#fff" stroke={INK} strokeWidth={4} />
									<circle cx={ex} cy={103} r={6} fill={INK} />
								</g>
							))}
						</g>
					}
				/>
				<RX x={1320} y={1070} h={600} r={{kind: 'athenian', mouth: 'scream', eyes: 'dot', arm: 'out', flip: true}} />
				<At x={1560} y={250}>
					<Bubble text="" w={640} tail="left">
						<Scribble w={520} lines={5} />
					</Bubble>
				</At>
				<T text="TOO MANY WORDS" x={540} y={130} size={96} />
			</BG>
		);
	},
	// KROG: "Krog say nothing."
	l02_1: () => (
		<BG>
			<Krog x={760} y={1720} h={1520} p={S({mouth: 'flat'})} />
			<At x={1420} y={340}>
				<Bubble text="" w={320} tail="left"><SubtitleDots /></Bubble>
			</At>
		</BG>
	),
	// KROG: "Krog best Spartan."
	l02_2: () => {
		const x = 960, y = 1060 - 320, h = 460;
		const [mx, my] = kp(x, y, h, 330, 380);
		return (
			<BG>
				<Base x={960} y={1060}><Podium /></Base>
				<Krog x={x} y={y} h={h} talk p={S({right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'closed'})} />
				<At x={mx} y={my}><Medal s={0.9} /></At>
				<At x={600} y={420}><Star s={1.2} /></At>
				<At x={1340} y={360}><Star s={0.9} /></At>
			</BG>
		);
	},
	// "The classic story."
	l03_1: () => (
		<BG>
			<At x={960} y={540}>
				<BannerScroll w={1500}>
					<div style={{fontFamily: HAND, fontSize: 140, color: INK}}>THE CLASSIC STORY</div>
				</BannerScroll>
			</At>
		</BG>
	),
	// "Philip the Second of Macedon sent a threat:"
	l03_2: () => {
		const x = 800, h = 800;
		const [hx, hy] = rp(x, 1070, h, 205, 190);
		const [vx, vy] = rp(x, 1070, h, 160, 70);
		return (
			<BG>
				<RX x={x} y={1070} h={h} r={{kind: 'king', arm: 'out', mouth: 'o', eyes: 'angry'}} />
				<At x={hx + 50} y={hy - 40} rot={10}><RolledLetter s={1.2} /></At>
				<At x={vx + 70} y={vy}><Sym kind="vein" s={1.0} /></At>
				<T text="PHILIP II" x={1460} y={200} size={130} />
				<Label text="of Macedon" x={1460} y={330} size={70} />
			</BG>
		);
	},
	// "if I enter Laconia, I will raze Sparta."
	l03_3: () => (
		<BG>
			<At x={960} y={540}>
				<div style={{position: 'relative', width: 1300, height: 760}}>
					<svg width={1300} height={760} style={{position: 'absolute', overflow: 'visible'}} strokeLinejoin="round">
						<path d="M90,60 H1210 V700 H90 Z" fill="#FFFDF4" stroke={INK} strokeWidth={10} />
						<rect x={40} y={30} width={1220} height={60} rx={30} fill="#E9D8A6" stroke={INK} strokeWidth={10} />
						<rect x={40} y={670} width={1220} height={60} rx={30} fill="#E9D8A6" stroke={INK} strokeWidth={10} />
						<circle cx={1090} cy={600} r={50} fill={RED} stroke={INK} strokeWidth={8} />
						<path d="M1070,580 L1110,620 M1110,580 L1070,620" stroke="#8E2420" strokeWidth={8} />
					</svg>
					<div style={{position: 'absolute', left: 0, top: 160, width: 1300, textAlign: 'center', fontFamily: HAND, fontSize: 70, color: '#6B6B6B'}}>if I enter Laconia,</div>
					<div style={{position: 'absolute', left: 0, top: 290, width: 1300, textAlign: 'center', fontFamily: HAND, fontSize: 130, color: INK}}>I WILL RAZE SPARTA</div>
					<div style={{position: 'absolute', left: 180, top: 500}}><Fire s={1.1} /></div>
					<div style={{position: 'absolute', left: 800, top: 570, fontFamily: HAND, fontSize: 60, color: INK}}>- Philip</div>
				</div>
			</At>
		</BG>
	),
	// "The Spartans, we are told, answered with one word. If."
	l03_4: () => (
		<BG>
			<RX x={680} y={1300} h={1320} r={{kind: 'spartan', mouth: 'flat', eyes: 'dot'}} />
			<At x={1420} y={380}>
				<Bubble text="IF." w={620} size={240} tail="left" />
			</At>
		</BG>
	),
	// KROG: "If. If what?"
	l04_1: () => (
		<BG>
			<Krog x={720} y={1110} h={860} talk p={S({right: 'hang', left: 'scratch', mouth: 'o', eyes: 'up', brow: 'raised'})} />
			<At x={1420} y={300}>
				<Bubble text="" w={500} think tail="left"><Sym kind="qq" s={1.2} /></Bubble>
			</At>
		</BG>
	),
	// KROG: "Krog confuse."
	l04_2: () => (
		<BG>
			<Krog x={960} y={1030} h={460} talk p={S({mouth: 'frown', eyes: 'side', brow: 'worried'})} />
			{[
				[560, 300, 150, -14],
				[800, 180, 110, 10],
				[1150, 170, 140, -6],
				[1420, 320, 170, 14],
				[420, 620, 120, 8],
				[1520, 640, 130, -10],
				[660, 860, 100, -20],
				[1300, 880, 110, 18],
				[1720, 160, 90, 6],
				[220, 220, 100, -8],
			].map(([x, y, s, r], i) => (
				<Word key={i} text="?" x={x} y={y} size={s * 1.5} rot={r} big color="#FFD23F" />
			))}
		</BG>
	),
	// "That is the idea."
	l05_1: () => (
		<BG>
			<RX
				x={1140}
				y={1300}
				h={1320}
				r={{kind: 'spartan', mouth: 'flat', eyes: 'dot', arm: 'down'}}
				over={
					<g>
						{/* half-closed smug lids */}
						{[80, 120].map((ex) => (
							<g key={ex}>
								<path d={`M${ex - 11},113 C${ex - 11},100 ${ex + 11},100 ${ex + 11},113 Z`} fill={F.skin} />
								<path d={`M${ex - 11},113 H${ex + 11}`} stroke={INK} strokeWidth={4} />
							</g>
						))}
						{/* smirk */}
						<ellipse cx={100} cy={151} rx={20} ry={9} fill={F.skin} />
						<path d="M84,152 Q102,158 120,142" fill="none" stroke={INK} strokeWidth={6} />
						{/* crossed arms */}
						<path d="M44,210 C70,236 120,244 156,236" fill="none" stroke={INK} strokeWidth={36} />
						<path d="M44,210 C70,236 120,244 156,236" fill="none" stroke={F.skin} strokeWidth={22} />
						<path d="M156,206 C130,228 80,236 40,236" fill="none" stroke={INK} strokeWidth={36} />
						<path d="M156,206 C130,228 80,236 40,236" fill="none" stroke={F.skin} strokeWidth={22} />
						<circle cx={42} cy={234} r={15} fill={F.skin} stroke={INK} strokeWidth={5} />
						<circle cx={156} cy={234} r={15} fill={F.skin} stroke={INK} strokeWidth={5} />
					</g>
				}
			/>
		</BG>
	),
	// "Why waste words on a king? A good Spartan answer was short, sharp and slightly rude."
	l05_2: () => {
		const kx = 560, kh2 = 720;
		const [vx, vy] = rp(kx, 1070, kh2, 160, 70);
		return (
			<BG>
				<RX x={kx} y={1070} h={kh2} r={{kind: 'king', mouth: 'o', eyes: 'angry', arm: 'out'}} />
				<At x={vx + 60} y={vy}><Sym kind="vein" s={0.9} /></At>
				<Base x={1340} y={1070}><SpartanBack h={760} /></Base>
				<T text="WORDS: SAVED" x={960} y={120} size={110} />
			</BG>
		);
	},
	// "Rule five. Endure the whipping."
	o01_1: () => (
		<BG>
			<Word text="5" x={680} y={620} size={560} big color={RED} />
			<Base x={1260} y={900}><Altar w={440} /></Base>
			<T text="RULE 5: ENDURE" y={130} size={110} />
		</BG>
	),
	// "At the sanctuary of Artemis Orthia,"
	o01_2: () => (
		<BG>
			<Base x={820} y={1050}><Temple w={1000} /></Base>
			<At x={820} y={200}>
				<div style={{padding: '12px 40px', background: '#E9C98F', border: `8px solid ${INK}`, borderRadius: 12, fontFamily: HAND, fontSize: 96, color: INK}}>ARTEMIS ORTHIA</div>
			</At>
			<Layer><path d="M620,250 L560,350 M1020,250 L1080,350" stroke={INK} strokeWidth={8} /></Layer>
			<Base x={1560} y={1050}><Altar w={300} /></Base>
		</BG>
	),
	// "boys were whipped at the altar to show they could take pain."
	o01_3: () => {
		const ax = 520, ah = 800;
		const [hx, hy] = rp(ax, 1070, ah, 40, 100, true);
		const [bx, by] = rp(1380, 1070, 600, 150, 190);
		return (
			<BG>
				<Layer>
					<path d={`M${hx},${hy} C${hx + 120},${hy - 160} ${hx + 260},${hy - 220} ${hx + 380},${hy - 240}`} fill="none" stroke={INK} strokeWidth={14} />
					<path d={`M${hx},${hy} C${hx + 120},${hy - 160} ${hx + 260},${hy - 220} ${hx + 380},${hy - 240}`} fill="none" stroke="#B58A52" strokeWidth={6} />
				</Layer>
				<RX x={ax} y={1070} h={ah} r={{kind: 'elder', arm: 'up', mouth: 'flat', eyes: 'dot', flip: true}} />
				<Base x={960} y={1070}><Altar w={320} /></Base>
				<RX x={1380} y={1070} h={600} r={{kind: 'spartanBoy', mouth: 'flat', eyes: 'wide'}} />
				<At x={bx + 60} y={by - 60}><Star s={0.6} /></At>
			</BG>
		);
	},
	// KROG: "Krog say no."
	o02_1: () => {
		const x = 960, y = 1720, h = 1520;
		const [cx, cy] = kh(x, y, h, 352, 118);
		const [sx, sy] = kh(x, y, h, 440, 170);
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={S({right: 'wave', left: 'fistUp', mouth: 'frown', eyes: 'wide', brow: 'worried'})} />
				<Word text="NO" x={cx} y={cy - 170} size={210} big color="#C8202A" />
				<At x={sx + 40} y={sy}><Sym kind="sweat" s={0.9} /></At>
				<At x={sx + 70} y={sy + 170}><Sym kind="sweat" s={0.6} /></At>
			</BG>
		);
	},
	// KROG: "Krog hide behind rock."
	o02_2: () => {
		const x = 900, y = 950, h = 640;
		const [sx, sy] = kh(x, y, h, 420, 130);
		return (
			<BG>
				<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: 'ellipse(104px 130px at 948px 500px)'}}>
					<Krog x={x} y={y} h={h} p={S({eyes: 'side', brow: 'worried', mouth: 'frown'})} />
				</div>
				<Base x={1470} y={1050} rot={-20}>
					<Svg w={220} h={200} vb="0 0 220 200"><path d="M10,190 L60,10 C120,40 180,120 210,190 Z" fill={RED} stroke={INK} strokeWidth={LW} /></Svg>
				</Base>
				<Base x={960} y={1070}><BigRock w={1000} /></Base>
				<Word text={'KROG\n(NOT HERE)'} x={960} y={880} size={84} />
				<At x={sx + 30} y={sy - 20}><Sym kind="sweat" s={0.7} /></At>
			</BG>
		);
	},
	// "The goal was silence. Crying meant failure. Silence meant glory, and a very sore back."
	o03_1: () => {
		const x = 960, h = 780;
		const [tx, ty] = rp(x, 1070, h, 100, 66);
		return (
			<BG>
				<RX
					x={x}
					y={1070}
					h={h}
					r={{kind: 'spartanBoy', mouth: 'flat', eyes: 'dot'}}
					over={
						<g>
							<rect x={74} y={142} width={52} height={16} rx={6} fill="#D8D8D8" stroke={INK} strokeWidth={3} />
							<path d="M78,150 H124" stroke={INK} strokeWidth={2} />
							{[80, 86, 92, 98, 104, 110, 116, 122].map((zx) => <path key={zx} d={`M${zx},143 V157`} stroke={INK} strokeWidth={1.6} />)}
							<rect x={122} y={146} width={9} height={18} rx={3} fill="#C9A13B" stroke={INK} strokeWidth={2.4} />
						</g>
					}
				/>
				<Pop at={144} x={tx} y={ty + 40}><Laurel s={1.8} /></Pop>
				<Pop at={144} x={1500} y={400}><Word text="glory" x={0} y={0} size={90} /></Pop>
			</BG>
		);
	},
	// KROG: "Krog cry."
	o04_1: () => {
		const x = 960, y = 1040, h = 520;
		const [lx, ly] = kh(x, y, h, 330, 196);
		const [rx, ry] = kh(x, y, h, 374, 196);
		return (
			<BG>
				<Krog x={x} y={y} h={h} talk p={S({mouth: 'open', eyes: 'closed', brow: 'worried'})} />
				<Layer>
					<path d={`M${lx - 10},${ly} C${lx - 160},${ly - 120} ${lx - 330},${ly - 40} ${lx - 380},1030`} fill="none" stroke={INK} strokeWidth={20} />
					<path d={`M${lx - 10},${ly} C${lx - 160},${ly - 120} ${lx - 330},${ly - 40} ${lx - 380},1030`} fill="none" stroke={TEAR} strokeWidth={10} />
					<path d={`M${rx + 10},${ry} C${rx + 160},${ry - 120} ${rx + 330},${ry - 40} ${rx + 380},1030`} fill="none" stroke={INK} strokeWidth={20} />
					<path d={`M${rx + 10},${ry} C${rx + 160},${ry - 120} ${rx + 330},${ry - 40} ${rx + 380},1030`} fill="none" stroke={TEAR} strokeWidth={10} />
					<ellipse cx={lx - 380} cy={1036} rx={120} ry={22} fill={TEAR} stroke={INK} strokeWidth={6} />
					<ellipse cx={rx + 380} cy={1036} rx={120} ry={22} fill={TEAR} stroke={INK} strokeWidth={6} />
				</Layer>
			</BG>
		);
	},
	// KROG: "Krog cry very quiet."
	o04_2: () => (
		<BG>
			<At x={960} y={400}>
				<Bubble text="" w={300} tail="left"><Sym kind="dots" s={0.7} /></Bubble>
			</At>
			<At x={860} y={760}><Tear s={2.2} /></At>
			<At x={1070} y={790}><Tear s={2.2} /></At>
			<Label text="(very quiet)" x={960} y={1000} size={60} />
		</BG>
	),
};
