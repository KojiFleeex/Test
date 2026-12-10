import React from 'react';
// Builder group B: chapters "combs" (c..), "kit" (k..) and "looks" (l..). Every key = shot id from shots.json.
import {BG, T, Label, RedX, Arrow, Krog, Word, Roman, Board, Sym, At, Pop, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Comb, Bowl, NAVY, ANTLER, STEEL} from './props';

const LW = 8;
const RED = '#C8202A';
const GOLD = '#E8B923';
const BRONZE = '#C9A13B';
const BLOND = '#F2D33C';
const LEATHER = '#8A5A34';
const SOUP = '#E8923A';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// head-local point (KrogFlat Head coords, before the head transform) -> KrogFlat viewBox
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

// Krog in the Viking look of this chapter: blue tunic, dirty. Never horns.
const V = (p: KrogFlatProps = {}): KrogFlatProps => ({costume: 'viking', dirt: true, ...p});

// Krog + an svg overlay in KrogFlat coordinates. `head` children are drawn in Head coords
// (eyes at 330,184 / 374,184, dome top 352,118, mouth ~355,250); `back` is drawn behind Krog.
const KX: React.FC<{x: number; y: number; h: number; p?: KrogFlatProps; head?: React.ReactNode; back?: React.ReactNode}> = ({x, y, h, p = {}, head, back}) => {
	const w = (h * 600) / 700;
	const box: React.CSSProperties = {position: 'absolute', left: x - w / 2, top: y - (h * 665) / 700, width: w, height: h};
	const layer = (c: React.ReactNode) => (
		<div style={box}>
			<svg viewBox="0 0 600 700" width="100%" height="100%" style={{overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
				<g transform={p.flip ? 'translate(600 0) scale(-1 1)' : undefined}>
					<g transform="translate(0 50) translate(352 286) scale(1.32) translate(-352 -286)">{c}</g>
				</g>
			</svg>
		</div>
	);
	return (
		<>
			{back && layer(back)}
			<Krog x={x} y={y} h={h} p={p} />
			{head && layer(head)}
		</>
	);
};

// big yellow bleached hair mop (Head coords)
const YellowHair: React.FC = () => (
	<g>
		<path d="M276,176 C262,150 270,112 290,100 C284,70 318,58 330,74 C334,44 372,42 380,70 C396,52 430,70 418,100 C440,112 446,150 432,178 C418,160 404,150 392,150 C380,162 362,146 352,140 C340,150 322,160 310,150 C298,154 288,164 276,176 Z" fill={BLOND} stroke={INK} strokeWidth={6} />
		<path d="M312,96 C320,112 322,126 318,140 M352,80 C356,100 356,118 352,136 M392,98 C388,114 388,128 394,144" fill="none" stroke="#C9A21E" strokeWidth={5} />
	</g>
);
// thick black cat-eye makeup, eyes redrawn on top (Head coords)
const almond = (x: number, y: number, d: number, k = 1) =>
	`M${x - d * 18 * k},${y + 4 * k} C${x - d * 12 * k},${y - 30 * k} ${x + d * 16 * k},${y - 30 * k} ${x + d * 26 * k},${y - 4 * k} L${x + d * 52 * k},${y - 26 * k} L${x + d * 30 * k},${y + 12 * k} C${x + d * 16 * k},${y + 32 * k} ${x - d * 12 * k},${y + 32 * k} ${x - d * 18 * k},${y + 4 * k} Z`;
const Liner: React.FC = () => (
	<g>
		{[[330, -1], [374, 1]].map(([x, d]) => (
			<g key={x}>
				<path d={almond(x, 186, d, 0.9)} fill={INK} />
				<ellipse cx={x} cy={186} rx={12} ry={15} fill="#fff" />
				<circle cx={x + 3} cy={189} r={6.5} fill={INK} />
				<path d={`M${x + d * 30},${168} l${d * 10},-10 M${x + d * 18},${162} l${d * 6},-12`} stroke={INK} strokeWidth={4} />
			</g>
		))}
	</g>
);

const Sparkle: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={80 * s} height={80 * s} viewBox="0 0 80 80" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,2 C44,30 50,36 78,40 C50,44 44,50 40,78 C36,50 30,44 2,40 C30,36 36,30 40,2 Z" fill="#FFD23F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
	</svg>
);

const ShakeLines: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={360 * s} height={300 * s} viewBox="0 0 360 300" style={{display: 'block', overflow: 'visible'}}>
		<path d="M40,60 C10,110 10,190 40,240 M80,90 C60,120 60,180 80,210 M320,60 C350,110 350,190 320,240 M280,90 C300,120 300,180 280,210" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
	</svg>
);

const Fly: React.FC<{s?: number; trail?: boolean}> = ({s = 1, trail}) => (
	<Svg w={140 * s} h={80 * s} vb="0 0 140 80">
		{trail && <path d="M-80,60 C-50,30 -30,70 0,46 M-90,30 H-30" fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 10" />}
		<ellipse cx={58} cy={22} rx={20} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} transform="rotate(-20 58 22)" />
		<ellipse cx={82} cy={22} rx={20} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} transform="rotate(20 82 22)" />
		<circle cx={70} cy={46} r={17} fill={INK} />
	</Svg>
);

// little louse, optionally carrying a suitcase
const Louse: React.FC<{s?: number; bag?: boolean; sad?: boolean}> = ({s = 1, bag, sad}) => (
	<Svg w={120 * s} h={100 * s} vb="0 0 120 100">
		<path d="M30,80 l-14,16 M48,84 l-4,14 M70,84 l6,14 M86,78 l14,14" stroke={INK} strokeWidth={6} />
		<ellipse cx={58} cy={62} rx={36} ry={24} fill="#C9B79C" stroke={INK} strokeWidth={6} />
		<circle cx={92} cy={46} r={16} fill="#C9B79C" stroke={INK} strokeWidth={6} />
		<circle cx={97} cy={42} r={4} fill={INK} />
		{sad && <path d="M100,52 C102,60 98,66 94,66" fill="#7EC8E3" stroke={INK} strokeWidth={3} />}
		<path d="M98,32 l10,-16 M88,32 l-2,-18" stroke={INK} strokeWidth={4} />
		{bag && (
			<g>
				<path d="M64,30 V14" stroke={INK} strokeWidth={5} />
				<rect x={40} y={-26} width={50} height={38} rx={6} fill="#B5652B" stroke={INK} strokeWidth={5} />
				<path d="M56,-26 v-8 h18 v8" fill="none" stroke={INK} strokeWidth={5} />
			</g>
		)}
	</Svg>
);

const Nest: React.FC<{w?: number}> = ({w = 520}) => (
	<Svg w={w} h={w * 0.4} vb="0 0 520 208">
		<path d="M10,40 C20,190 500,190 510,40 C420,80 100,80 10,40 Z" fill="#A9773F" stroke={INK} strokeWidth={9} />
		<path d="M40,80 L180,130 M120,60 L300,150 M260,70 L460,120 M380,60 L160,160 M470,80 L320,170 M30,110 L230,90" fill="none" stroke="#6B4226" strokeWidth={7} />
		<path d="M-6,46 l40,-10 M500,30 l26,22 M60,150 l-30,14" stroke={INK} strokeWidth={7} />
	</Svg>
);

// round little bird. look: 'up' (default), 'closed' (whistling), 'love'
const Bird: React.FC<{s?: number; look?: 'open' | 'closed' | 'love'; flap?: boolean}> = ({s = 1, look = 'open', flap}) => (
	<Svg w={200 * s} h={170 * s} vb="0 0 200 170">
		{flap && <path d="M70,80 C40,20 10,30 0,40 C30,60 40,90 70,100 Z" fill="#4C9BD6" stroke={INK} strokeWidth={6} />}
		<ellipse cx={100} cy={100} rx={70} ry={62} fill="#4C9BD6" stroke={INK} strokeWidth={7} />
		<ellipse cx={110} cy={122} rx={38} ry={30} fill="#F3EBD3" />
		<path d="M160,86 L196,98 L160,112 Z" fill="#F28C28" stroke={INK} strokeWidth={6} />
		{look === 'open' && <><circle cx={134} cy={74} r={14} fill="#FFF" stroke={INK} strokeWidth={5} /><circle cx={138} cy={74} r={6} fill={INK} /></>}
		{look === 'closed' && <path d="M122,76 Q134,86 146,76" fill="none" stroke={INK} strokeWidth={6} />}
		{look === 'love' && <path d="M134,70 C134,60 120,60 120,72 C120,82 134,88 134,94 C134,88 148,82 148,72 C148,60 134,60 134,70 Z" fill="#E0457B" stroke={INK} strokeWidth={4} />}
		<path d="M40,96 L14,84 L22,110 Z" fill="#4C9BD6" stroke={INK} strokeWidth={6} />
	</Svg>
);

// grooming tools (bronze), drawn upright, height h
const EarSpoon: React.FC<{h?: number}> = ({h = 400}) => (
	<Svg w={h * 0.2} h={h} vb="0 0 80 400">
		<rect x={30} y={40} width={20} height={350} rx={10} fill={BRONZE} stroke={INK} strokeWidth={6} />
		<ellipse cx={40} cy={30} rx={22} ry={28} fill={BRONZE} stroke={INK} strokeWidth={6} />
		<ellipse cx={40} cy={28} rx={10} ry={14} fill="#9C7A26" />
		<circle cx={40} cy={370} r={10} fill="none" stroke={INK} strokeWidth={5} />
	</Svg>
);
const Tweezers: React.FC<{h?: number}> = ({h = 400}) => (
	<Svg w={h * 0.3} h={h} vb="0 0 120 400">
		<path d="M54,20 L20,390 L34,392 L60,40 Z M66,20 L100,390 L86,392 L60,40 Z" fill={BRONZE} stroke={INK} strokeWidth={6} />
		<rect x={42} y={6} width={36} height={30} rx={8} fill={BRONZE} stroke={INK} strokeWidth={6} />
	</Svg>
);
const NailCleaner: React.FC<{h?: number}> = ({h = 400}) => (
	<Svg w={h * 0.2} h={h} vb="0 0 80 400">
		<circle cx={40} cy={26} r={20} fill="none" stroke={INK} strokeWidth={16} />
		<circle cx={40} cy={26} r={20} fill="none" stroke={BRONZE} strokeWidth={7} />
		<path d="M30,48 L50,48 L48,330 L40,396 L32,330 Z" fill={BRONZE} stroke={INK} strokeWidth={6} />
	</Svg>
);

const Pouch: React.FC<{w?: number}> = ({w = 640}) => (
	<Svg w={w} h={w * 0.62} vb="0 0 640 400">
		<path d="M110,110 C20,220 40,396 320,396 C600,396 620,220 530,110 Z" fill={LEATHER} stroke={INK} strokeWidth={LW} />
		<path d="M100,112 C120,80 150,130 180,96 C210,130 240,80 270,104 C300,74 340,124 370,96 C400,130 430,80 460,104 C490,74 520,124 540,110 C440,150 200,150 100,112 Z" fill="#5E3A1E" stroke={INK} strokeWidth={LW} />
		<path d="M110,170 C220,200 420,200 530,170" fill="none" stroke={INK} strokeWidth={6} />
		<path d="M300,180 C270,230 250,260 230,300 M340,180 C360,230 380,260 400,290" fill="none" stroke={INK} strokeWidth={16} />
		<path d="M300,180 C270,230 250,260 230,300 M340,180 C360,230 380,260 400,290" fill="none" stroke={GOLD} strokeWidth={7} />
		<ellipse cx={320} cy={180} rx={28} ry={18} fill={GOLD} stroke={INK} strokeWidth={6} />
	</Svg>
);
// small closed drawstring bag
const Bag: React.FC<{w?: number}> = ({w = 240}) => (
	<Svg w={w} h={w * 1.1} vb="0 0 240 264">
		<path d="M90,70 C20,120 10,250 120,256 C230,250 220,120 150,70 Z" fill={LEATHER} stroke={INK} strokeWidth={LW} />
		<path d="M80,30 C100,60 140,60 160,30 L150,74 C130,82 110,82 90,74 Z" fill={LEATHER} stroke={INK} strokeWidth={6} />
		<path d="M84,74 C110,90 130,90 156,74" fill="none" stroke={GOLD} strokeWidth={10} />
		<path d="M84,74 C110,90 130,90 156,74" fill="none" stroke={INK} strokeWidth={3} />
	</Svg>
);

// pointing hand coming in from the left (narrator), finger tip at right end
const PointHand: React.FC<{w?: number}> = ({w = 560}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 560 280">
		<rect x={-200} y={80} width={260} height={150} fill="#FFFFFF" stroke={INK} strokeWidth={LW} />
		<rect x={40} y={70} width={40} height={170} rx={10} fill="#DDEFF8" stroke={INK} strokeWidth={LW} />
		<path d="M80,90 C120,70 220,70 260,90 L520,96 C556,98 556,140 520,142 L300,146 C320,170 320,220 290,236 C220,250 120,250 80,230 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M200,150 C240,150 270,160 280,180 M190,190 C230,192 260,200 270,220" fill="none" stroke={INK} strokeWidth={6} />
	</Svg>
);

// Viking head + shoulders bust. beard: 'blond' | 'dark' | 'split'
const VikingBust: React.FC<{w?: number; woman?: boolean; beard?: 'blond' | 'dark' | 'split'; liner?: boolean; mouth?: 'smile' | 'grin'}> = ({w = 600, woman, beard = 'blond', liner, mouth = 'smile'}) => {
	const id = `vb${woman ? 'w' : 'm'}${beard}${liner ? 'l' : ''}`;
	const DARK = '#4A3020';
	const eye = (x: number) => (
		<g key={x}>
			{liner && <path d={almond(x, 250, x < 300 ? -1 : 1, 1.45)} fill={INK} />}
			<ellipse cx={x} cy={250} rx={24} ry={28} fill="#FFF" stroke={INK} strokeWidth={6} />
			<circle cx={x + 4} cy={254} r={10} fill={INK} />
		</g>
	);
	const beardD = 'M168,300 C170,420 230,500 300,500 C370,500 430,420 432,300 C400,340 360,330 300,336 C240,330 200,340 168,300 Z';
	return (
		<Svg w={w} h={w * 1.1} vb="0 0 600 660">
			<defs>
				<clipPath id={`${id}L`}><rect x={0} y={0} width={300} height={660} /></clipPath>
				<clipPath id={`${id}R`}><rect x={300} y={0} width={300} height={660} /></clipPath>
			</defs>
			{/* shoulders */}
			<path d="M40,660 C40,520 140,460 300,460 C460,460 560,520 560,660 Z" fill={woman ? '#4E8A55' : NAVY} stroke={INK} strokeWidth={LW} />
			{woman && [210, 390].map((x) => <circle key={x} cx={x} cy={560} r={30} fill="#C8A23A" stroke={INK} strokeWidth={6} />)}
			{/* woman braids behind */}
			{woman && (
				<g>
					<path d="M150,250 C120,360 130,470 150,560 M450,250 C480,360 470,470 450,560" fill="none" stroke={INK} strokeWidth={50} />
					<path d="M150,250 C120,360 130,470 150,560 M450,250 C480,360 470,470 450,560" fill="none" stroke={BLOND} strokeWidth={36} strokeDasharray="30 8" />
				</g>
			)}
			{/* head */}
			<ellipse cx={300} cy={270} rx={150} ry={170} fill={F.skin} stroke={INK} strokeWidth={LW} />
			{eye(240)}
			{eye(360)}
			<path d="M300,270 C284,300 292,320 318,316" fill="none" stroke={INK} strokeWidth={7} />
			{!woman && (
				<g>
					{beard === 'split' ? (
						<>
							<path d={beardD} fill={DARK} stroke={INK} strokeWidth={LW} clipPath={`url(#${id}L)`} />
							<path d={beardD} fill={BLOND} stroke={INK} strokeWidth={LW} clipPath={`url(#${id}R)`} />
							<path d="M300,330 V500" stroke={INK} strokeWidth={6} strokeDasharray="14 10" />
						</>
					) : (
						<path d={beardD} fill={beard === 'dark' ? DARK : BLOND} stroke={INK} strokeWidth={LW} />
					)}
					<path d="M220,346 C260,320 340,320 380,346 C350,356 250,356 220,346 Z" fill={beard === 'dark' ? DARK : BLOND} stroke={INK} strokeWidth={6} />
					{beard === 'split' && <path d="M220,346 C260,320 300,322 300,330 L300,352 C270,354 240,352 220,346 Z" fill={DARK} stroke={INK} strokeWidth={6} />}
				</g>
			)}
			{mouth === 'grin' ? (
				<path d="M256,366 C270,398 330,398 344,366 Z" fill="#FFF" stroke={INK} strokeWidth={6} />
			) : (
				<path d="M262,370 Q300,392 338,370" fill="none" stroke={INK} strokeWidth={7} />
			)}
			{/* helmet / hair */}
			{woman ? (
				<path d="M146,250 C120,40 480,40 454,250 C430,180 170,180 146,250 Z" fill={BLOND} stroke={INK} strokeWidth={LW} />
			) : (
				<g>
					<path d="M140,190 C130,40 470,40 460,190 Z" fill={STEEL} stroke={INK} strokeWidth={LW} />
					<path d="M300,60 V188 M146,160 C240,140 360,140 454,160" fill="none" stroke={INK} strokeWidth={7} />
					{beard === 'split' && <path d="M140,190 C138,230 150,260 160,280 M460,190 C462,230 450,260 440,280" fill="none" stroke="none" />}
				</g>
			)}
		</Svg>
	);
};

// big flat soap bar
const SoapBar: React.FC<{w?: number}> = ({w = 700}) => (
	<Svg w={w} h={w * 0.6} vb="0 0 700 420">
		<path d="M60,140 L520,90 L660,170 L200,230 Z" fill="#FFF3C4" stroke={INK} strokeWidth={LW} />
		<path d="M60,140 L200,230 L200,380 L60,290 Z" fill="#E6CF7E" stroke={INK} strokeWidth={LW} />
		<path d="M200,230 L660,170 L660,320 L200,380 Z" fill="#F4D58D" stroke={INK} strokeWidth={LW} />
		<text x={430} y={305} textAnchor="middle" fontFamily={BIG} fontSize={96} fill="#C9A21E" stroke={INK} strokeWidth={4} paintOrder="stroke" transform="rotate(-7 430 290)">LYE</text>
	</Svg>
);

const Warn: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={220 * s} h={200 * s} vb="0 0 220 200">
		<path d="M110,10 L210,190 L10,190 Z" fill="#FFD23F" stroke={INK} strokeWidth={10} />
		<path d="M110,70 V130" stroke={INK} strokeWidth={18} />
		<circle cx={110} cy={162} r={10} fill={INK} />
	</Svg>
);

const Skull: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={100 * s} h={100 * s} vb="0 0 100 100">
		<path d="M50,6 C20,6 8,28 10,50 C12,64 22,68 24,74 L24,92 L76,92 L76,74 C78,68 88,64 90,50 C92,28 80,6 50,6 Z" fill="#FFF" stroke={INK} strokeWidth={6} />
		<circle cx={34} cy={48} r={11} fill={INK} />
		<circle cx={66} cy={48} r={11} fill={INK} />
		<path d="M50,60 l-6,12 h12 Z M38,92 V80 M50,92 V80 M62,92 V80" fill={INK} stroke={INK} strokeWidth={4} />
	</Svg>
);

// Scandinavia cartoon map
const ScandiMap: React.FC<{w?: number}> = ({w = 1100}) => (
	<Svg w={w} h={w * 0.7} vb="0 0 1000 700">
		<defs>
			<clipPath id="scandiB"><rect x={4} y={4} width={992} height={692} rx={24} /></clipPath>
		</defs>
		<g clipPath="url(#scandiB)">
			<rect x={0} y={0} width={1000} height={700} fill="#7EC8E3" />
			<g fill="#CDB57A" stroke={INK} strokeWidth={7}>
				{/* Norway + Sweden */}
				<path d="M200,-10 C170,60 120,140 110,220 C100,300 150,380 230,440 C270,470 310,500 340,500 C360,470 370,450 390,460 C410,480 410,540 430,600 C440,630 470,650 500,640 C540,620 560,580 556,520 C550,470 540,440 560,400 C590,350 620,300 610,240 C600,180 560,150 580,100 C600,50 640,20 650,-10 Z" />
				{/* Finland */}
				<path d="M720,-10 C700,60 730,120 760,200 C780,260 760,320 800,370 C860,400 940,390 1010,400 V-10 Z" />
				{/* Baltic coast */}
				<path d="M790,710 C780,640 800,580 850,540 C900,510 960,510 1010,500 V710 Z" />
				{/* Denmark */}
				<path d="M300,710 C290,650 286,600 310,570 C330,560 350,570 352,600 C356,640 370,680 380,710 Z" />
				<ellipse cx={420} cy={660} rx={30} ry={22} />
				{/* Gotland */}
				<ellipse cx={680} cy={540} rx={26} ry={62} transform="rotate(22 680 540)" />
			</g>
		</g>
		<rect x={4} y={4} width={992} height={692} rx={24} fill="none" stroke={INK} strokeWidth={10} />
	</Svg>
);

// big open mouth with filed front teeth (Viking moustache + beard)
const GroovedTeeth: React.FC<{w?: number; rocks?: boolean; skin?: string; hair?: string}> = ({w = 1300, rocks, skin = F.skin, hair = BLOND}) => {
	const front = [[500, 140], [660, 140]];
	return (
		<Svg w={w} h={w * 0.55} vb="0 0 1300 715">
			<path d="M0,0 H1300 V715 H0 Z" fill={skin} />
			<path d="M200,230 C300,150 1000,150 1100,230 C1110,420 950,560 650,560 C350,560 190,420 200,230 Z" fill={F.mouth} stroke={INK} strokeWidth={12} />
			<path d="M380,470 C480,420 820,420 920,470 C850,530 450,530 380,470 Z" fill="#C0485A" />
			{/* side upper teeth */}
			{[[300, 110], [400, 100], [800, 100], [900, 110]].map(([x, ww], i) => <rect key={i} x={x} y={190} width={ww} height={130} rx={18} fill="#FFFDF4" stroke={INK} strokeWidth={9} />)}
			{/* front teeth with horizontal grooves */}
			{front.map(([x, ww], i) => (
				<g key={i}>
					<rect x={x} y={180} width={ww} height={220} rx={20} fill="#FFFDF4" stroke={INK} strokeWidth={10} />
					{[250, 295, 340].map((y) => <path key={y} d={`M${x + 16},${y} H${x + ww - 16}`} stroke={INK} strokeWidth={11} />)}
					{rocks && [[x + 40, 248], [x + 100, 294], [x + 60, 340]].map(([rx, ry], j) => <ellipse key={j} cx={rx} cy={ry} rx={24} ry={15} fill={F.rock} stroke={INK} strokeWidth={4} />)}
				</g>
			))}
			{/* moustache */}
			<path d="M150,210 C300,60 560,120 650,160 C740,120 1000,60 1150,210 C1000,170 800,190 650,200 C500,190 300,170 150,210 Z" fill={hair} stroke={INK} strokeWidth={10} />
			<path d="M120,715 C140,620 260,560 360,590 C460,620 560,610 650,610 C740,610 840,620 940,590 C1040,560 1160,620 1180,715 Z" fill={hair} stroke={INK} strokeWidth={10} />
		</Svg>
	);
};

const File: React.FC<{w?: number}> = ({w = 620}) => (
	<Svg w={w} h={w * 0.22} vb="0 0 620 136">
		<path d="M200,30 L590,40 C610,42 610,96 590,98 L200,106 Z" fill={STEEL} stroke={INK} strokeWidth={LW} />
		{Array.from({length: 12}, (_, i) => <path key={i} d={`M${230 + i * 30},40 l20,56`} stroke={INK} strokeWidth={4} />)}
		<rect x={10} y={40} width={200} height={56} rx={24} fill={LEATHER} stroke={INK} strokeWidth={LW} />
	</Svg>
);

// Krog from behind, scratching his back with the comb (full body back view)
const KrogBackScratch: React.FC<{w?: number}> = ({w = 760}) => (
	<Svg w={w} h={w * 1.25} vb="0 0 760 950">
		{/* legs + boots */}
		<path d="M270,700 L262,860 M490,700 L498,860" stroke={INK} strokeWidth={84} />
		<path d="M270,700 L262,860 M490,700 L498,860" stroke={F.skin} strokeWidth={68} />
		<ellipse cx={258} cy={890} rx={70} ry={44} fill={F.boot} stroke={INK} strokeWidth={LW} />
		<ellipse cx={502} cy={890} rx={70} ry={44} fill={F.boot} stroke={INK} strokeWidth={LW} />
		{/* left arm hanging */}
		<path d="M150,380 C120,480 120,580 140,650" stroke={INK} strokeWidth={96} />
		<path d="M150,380 C120,480 120,580 140,650" stroke={F.skin} strokeWidth={80} />
		{/* tunic back */}
		<path d="M150,330 C170,270 270,250 380,250 C490,250 590,270 610,330 L600,740 C500,770 260,770 160,740 Z" fill={NAVY} stroke={INK} strokeWidth={LW} />
		<rect x={160} y={600} width={440} height={44} rx={10} fill="#6B4226" stroke={INK} strokeWidth={6} />
		{/* mud on back */}
		<g fill="#7A5C3E" opacity={0.8}>
			<ellipse cx={260} cy={420} rx={30} ry={20} />
			<ellipse cx={330} cy={530} rx={22} ry={14} />
		</g>
		{/* raised right arm: upper arm up, forearm bending down behind the head */}
		<path d="M590,340 C640,250 630,170 560,130" stroke={INK} strokeWidth={96} fill="none" />
		<path d="M590,340 C640,250 630,170 560,130" stroke={F.skin} strokeWidth={80} fill="none" />
		{/* head from behind */}
		<ellipse cx={380} cy={190} rx={150} ry={140} fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M232,190 C200,180 196,240 236,248 M528,190 C560,180 564,240 524,248" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M360,56 L350,20 M382,52 L384,14 M404,56 L418,22" stroke={F.brow} strokeWidth={12} />
		{/* forearm coming down past the head on the right, comb on the back */}
		<path d="M560,130 C520,180 500,260 470,330" stroke={INK} strokeWidth={84} fill="none" />
		<path d="M560,130 C520,180 500,260 470,330" stroke={F.skin} strokeWidth={68} fill="none" />
		<g transform="translate(440 380) rotate(-70)">
			<rect x={-70} y={-24} width={140} height={44} rx={14} fill={ANTLER} stroke={INK} strokeWidth={7} />
			{[-56, -36, -16, 4, 24, 44].map((x) => <rect key={x} x={x} y={18} width={12} height={56} rx={4} fill={ANTLER} stroke={INK} strokeWidth={5} />)}
		</g>
		<circle cx={472} cy={336} r={44} fill={F.skin} stroke={INK} strokeWidth={LW} />
	</Svg>
);

// phone-shaped hand mirror with a viking reflection
const PhoneMirror: React.FC = () => (
	<div style={{position: 'relative', width: 460, height: 800}}>
		<svg width={460} height={800} style={{position: 'absolute', overflow: 'visible'}}>
			<rect x={6} y={6} width={448} height={788} rx={60} fill="#2A2A2A" stroke={INK} strokeWidth={LW} />
			<rect x={34} y={80} width={392} height={640} rx={20} fill="#BFE6F2" stroke={INK} strokeWidth={6} />
			<rect x={190} y={34} width={80} height={16} rx={8} fill="#555" />
		</svg>
		<div style={{position: 'absolute', left: 40, top: 230}}><VikingBust w={380} mouth="grin" /></div>
		<div style={{position: 'absolute', left: 56, top: 104, width: 348, padding: '10px 0', background: '#FFF', border: `6px solid ${INK}`, borderRadius: 18, fontFamily: HAND, fontSize: 50, textAlign: 'center', color: INK}}>hair: perfect ✓</div>
	</div>
);

const Door: React.FC = () => (
	<Svg w={360} h={600}>
		<rect x={10} y={10} width={340} height={586} rx={10} fill="#B5652B" stroke={INK} strokeWidth={LW} />
		{[100, 180, 260].map((x) => <path key={x} d={`M${x},20 V586`} stroke={INK} strokeWidth={5} />)}
		<path d="M180,90 C180,70 150,70 150,95 C150,115 180,130 180,140 C180,130 210,115 210,95 C210,70 180,70 180,90 Z" fill={INK} />
		<circle cx={300} cy={330} r={16} fill={GOLD} stroke={INK} strokeWidth={5} />
	</Svg>
);

const Notice: React.FC<{lines: string[]; w?: number; size?: number}> = ({lines, w = 420, size = 70}) => (
	<div style={{width: w, padding: '22px 10px', background: '#FFFDF4', border: `8px solid ${INK}`, borderRadius: 8, fontFamily: HAND, fontSize: size, lineHeight: 1.05, color: INK, textAlign: 'center', position: 'relative'}}>
		<div style={{position: 'absolute', left: w / 2 - 22, top: -14, width: 28, height: 28, borderRadius: 14, background: RED, border: `5px solid ${INK}`}} />
		{lines.map((l) => <div key={l}>{l}</div>)}
	</div>
);

const SoupBowl: React.FC<{w?: number}> = ({w = 700}) => (
	<Svg w={w} h={w * 0.6} vb="0 0 700 420">
		<path d="M200,120 C180,60 230,40 220,0 M350,110 C330,50 380,30 370,-10 M500,120 C480,60 530,40 520,0" fill="none" stroke={INK} strokeWidth={8} opacity={0.6} />
		<path d="M20,170 C20,380 680,380 680,170 Z" fill="#E0D6C0" stroke={INK} strokeWidth={10} />
		<ellipse cx={350} cy={170} rx={330} ry={60} fill={SOUP} stroke={INK} strokeWidth={10} />
		<circle cx={250} cy={160} r={18} fill="#7FA05A" stroke={INK} strokeWidth={4} />
		<circle cx={430} cy={176} r={14} fill="#B5652B" stroke={INK} strokeWidth={4} />
	</Svg>
);

const Drop: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={40 * s} h={56 * s} vb="0 0 40 56">
		<path d="M20,2 C30,22 36,32 36,40 C36,50 28,54 20,54 C12,54 4,50 4,40 C4,32 10,22 20,2 Z" fill={SOUP} stroke={INK} strokeWidth={4} />
	</Svg>
);

// open hand, palm to camera, fingers up, dirty nails
const OpenHand: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={300 * s} h={380 * s} vb="0 0 300 380">
		{[[50, 110, 150], [110, 40, 150], [170, 30, 150], [228, 70, 140]].map(([x, top, len], i) => (
			<g key={i}>
				<rect x={x - 26} y={top} width={52} height={len + 60} rx={26} fill={F.skin} stroke={INK} strokeWidth={LW} />
				<path d={`M${x - 14},${top + 26} C${x - 14},${top + 6} ${x + 14},${top + 6} ${x + 14},${top + 26} Z`} fill="#5A3A20" stroke={INK} strokeWidth={4} />
			</g>
		))}
		<path d="M24,200 C20,330 70,376 160,376 C250,376 280,320 270,200 Z" fill={F.skin} stroke={INK} strokeWidth={LW} />
		<path d="M30,250 C0,220 -10,170 20,160 C40,156 60,200 80,240" fill={F.skin} stroke={INK} strokeWidth={LW} />
	</Svg>
);

const Counter: React.FC<{label: string; from: string; to: string}> = ({label, from, to}) => (
	<div style={{width: 520, padding: '20px 24px 26px', background: '#FFF', border: `8px solid ${INK}`, borderRadius: 26, fontFamily: HAND, color: INK, textAlign: 'center'}}>
		<div style={{fontSize: 70}}>{label}</div>
		<div style={{fontSize: 130, lineHeight: 1}}>
			{from} <span style={{fontSize: 100}}>→</span> <span style={{color: '#3E8E3E'}}>{to}</span>
		</div>
	</div>
);

const Signpost: React.FC<{text: string}> = ({text}) => (
	<div style={{position: 'relative', width: 520, height: 700}}>
		<svg width={520} height={700} style={{position: 'absolute', overflow: 'visible'}}>
			<rect x={240} y={150} width={40} height={550} fill={F.club} stroke={INK} strokeWidth={LW} />
			<path d="M20,60 L430,50 L500,120 L430,190 L20,190 Z" fill="#E9C98F" stroke={INK} strokeWidth={LW} />
		</svg>
		<div style={{position: 'absolute', left: 20, top: 58, width: 420, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: 90, color: INK}}>{text}</div>
	</div>
);

// ---------------- shots ----------------
export const SHOTS_B: Record<string, React.FC> = {
	// "Next proof: combs. Combs are among the most common finds in Viking graves."
	c01_1: () => (
		<BG>
			<At x={790} y={540}>
				<Board w={1260} h={860}>
					<div style={{fontFamily: HAND, fontSize: 110, color: INK, marginTop: -20}}>PROOF #2: COMBS</div>
					<div style={{marginTop: 40}}><Comb w={720} /></div>
				</Board>
			</At>
			<Krog x={1700} y={1330} h={920} p={V({right: "point", shades: true, mouth: "grin", flip: true})} />
		</BG>
	),
	// "Antler combs, for men and for women,"
	c01_2: () => (
		<BG>
			<At x={545} y={480} rot={180}><Comb w={240} /></At>
			<At x={1375} y={480} rot={180}><Comb w={240} /></At>
			<Base x={700} y={1060}><Roman kind="viking" h={720} arm="up" mouth="smile" /></Base>
			<Base x={1220} y={1060}><Roman kind="vikingWoman" h={720} arm="up" mouth="smile" flip /></Base>
			<T text="MEN + WOMEN" y={120} />
		</BG>
	),
	// "and they were often carried on the belt."
	c01_3: () => (
		<BG bg={NAVY}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<rect x={-20} y={300} width={1960} height={200} fill="#6B4226" stroke={INK} strokeWidth={10} />
				<path d="M0,330 H1920 M0,470 H1920" stroke="#C8A23A" strokeWidth={5} strokeDasharray="22 16" />
				<rect x={520} y={270} width={220} height={260} rx={24} fill="#C8A23A" stroke={INK} strokeWidth={10} />
				<rect x={570} y={320} width={120} height={160} rx={14} fill="#6B4226" stroke={INK} strokeWidth={8} />
				<path d="M1200,480 C1180,560 1180,620 1210,660 M1260,480 C1280,560 1280,620 1250,660" fill="none" stroke={INK} strokeWidth={22} />
				<path d="M1200,480 C1180,560 1180,620 1210,660 M1260,480 C1280,560 1280,620 1250,660" fill="none" stroke="#B5652B" strokeWidth={10} />
			</svg>
			<At x={1230} y={790}><Comb w={560} /></At>
			<At x={1560} y={690}><Sparkle s={1.2} /></At>
			<At x={900} y={820}><Sparkle s={0.8} /></At>
		</BG>
	),
	// KROG: "Krog have comb."
	c02_1: () => {
		const [fx, fy] = kp(760, 1110, 860, 550, 84);
		return (
			<BG>
				<At x={fx} y={fy - 110} rot={172}><Comb w={400} /></At>
				<Krog x={760} y={1110} h={860} p={V({right: 'fistUp', mouth: 'grin', brow: 'raised'})} />
				<At x={fx - 260} y={fy - 220}><Sparkle s={1.1} /></At>
				<At x={fx + 260} y={fy - 260}><Sparkle s={0.9} /></At>
				<At x={fx + 300} y={fy + 10}><Sparkle s={0.7} /></At>
			</BG>
		);
	},
	// KROG: "Krog use comb to scratch back."
	c02_2: () => (
		<BG>
			<Base x={880} y={1075}><KrogBackScratch w={790} /></Base>
			<At x={1460} y={500}><Sym kind="motion" s={1.0} /></At>
			<Word text="scritch scritch" x={1500} y={380} size={80} />
			<At x={560} y={300}><Sym kind="stars" s={0.9} /></At>
			<At x={420} y={560}><Fly s={0.8} /></At>
		</BG>
	),
	// "That is not what it is for, Krog. A comb on the belt means you cared how you looked."
	c03_1: () => (
		<BG>
			<At x={1120} y={620} rot={-40}><Comb w={360} /></At>
			<Krog x={1300} y={1720} h={1520} p={V({mouth: 'flat', eyes: 'side', brow: 'worried'})} />
			<At x={1720} y={560}><Sym kind="sweat" s={0.9} /></At>
			<Word text={'NOT A\nBACK SCRATCHER'} x={520} y={300} size={104} />
		</BG>
	),
	// "A Viking checked his hair the way you check your phone."
	c03_2: () => (
		<BG>
			<At x={1280} y={600} rot={-6}><PhoneMirror /></At>
			<Base x={720} y={1070}><Roman kind="viking" h={800} arm="out" mouth="smile" /></Base>
			<T text="HAIR CHECK = PHONE CHECK" x={720} y={110} size={84} />
		</BG>
	),
	// KROG: "Krog hair have bird. Bird live there."
	c04_1: () => {
		const [nx, ny] = kh(960, 1720, 1520, 352, 118);
		return (
			<BG>
				<Krog x={960} y={1720} h={1520} p={V({mouth: 'o', eyes: 'up', brow: 'raised'})} />
				<Base x={nx + 60} y={ny}><Bird s={1.3} /></Base>
				<Base x={nx} y={ny + 110}><Nest w={560} /></Base>
			</BG>
		);
	},
	// KROG: "Bird not pay rent."
	c04_2: () => (
		<BG>
			<Base x={960} y={560}><Bird s={2.4} look="closed" /></Base>
			<Base x={960} y={900}><Nest w={1200} /></Base>
			<At x={960} y={840} rot={-3}><Notice lines={['RENT DUE', 'paid: 0 worms']} w={520} size={76} /></At>
			<Word text="♪" x={1290} y={260} size={120} />
			<Word text="♪" x={1400} y={170} size={80} />
		</BG>
	),
	// "It gets better. Archaeologists also find grooming kits."
	k01_1: () => (
		<BG>
			<At x={700} y={330}><Sparkle s={1.0} /></At>
			<At x={500} y={400}><Sparkle s={0.7} /></At>
			<At x={655} y={440}><Bag w={200} /></At>
			<Base x={820} y={1080}><Roman kind="modern" h={820} arm="up" mouth="o" eyes="wide" /></Base>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M1240,900 L1380,420" stroke={INK} strokeWidth={24} />
				<path d="M1240,900 L1380,420" stroke={F.club} strokeWidth={12} />
				<path d="M1330,410 L1430,440" stroke={INK} strokeWidth={26} />
				<path d="M1330,410 L1430,440" stroke={F.club} strokeWidth={12} />
				<path d="M300,1090 L320,880 C400,860 520,890 600,870 C700,850 900,880 1000,866 C1120,850 1260,880 1360,880 L1380,1090 Z" fill="#8A5A34" stroke={INK} strokeWidth={10} />
				<path d="M420,960 l40,10 M760,1000 l50,-10 M1150,950 l40,14" stroke={INK} strokeWidth={6} />
</svg>
			<T text="GRAVE FIND" x={1260} y={150} />
		</BG>
	),
	// "Tweezers. Tiny ear spoons, which are for cleaning your ears."
	k01_2: () => (
		<BG>
			<At x={860} y={600} rot={-70}><EarSpoon h={1100} /></At>
			<At x={1420} y={360}><Sparkle s={1.3} /></At>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M1700,180 C1560,170 1480,300 1520,420 C1550,500 1640,520 1640,620 C1640,720 1760,760 1820,700 C1900,620 1940,260 1700,180 Z" fill={F.skin} stroke={INK} strokeWidth={12} />
				<path d="M1690,280 C1600,280 1580,380 1640,430 C1680,460 1700,520 1680,560" fill="none" stroke={INK} strokeWidth={9} />
			</svg>
			<T text="EAR SPOON" x={760} y={150} size={110} />
		</BG>
	),
	// "And nail cleaners."
	k01_3: () => (
		<BG>
			<At x={790} y={540} rot={-14}><Tweezers h={460} /></At>
			<At x={960} y={510}><EarSpoon h={500} /></At>
			<At x={1130} y={540} rot={14}><NailCleaner h={460} /></At>
			<Base x={960} y={1040}><Pouch w={760} /></Base>
			<T text="GROOMING KIT" y={110} />
		</BG>
	),
	// KROG: "Krog use ear spoon for soup."
	k02_1: () => {
		const [fx, fy] = kp(640, 1720, 1520, 550, 84);
		return (
			<BG>
				<Krog x={640} y={1720} h={1520} p={V({right: 'fistUp', mouth: 'grin', eyes: 'side'})} />
				<At x={fx + 110} y={fy + 170} rot={150}><EarSpoon h={280} /></At>
				<Base x={1560} y={1120}><SoupBowl w={760} /></Base>
				<Label text="ear spoon" x={1560} y={300} size={72} />
				<At x={1400} y={360} rot={150}><Arrow w={160} /></At>
			</BG>
		);
	},
	// KROG: "Soup good."
	k02_2: () => {
		const [hx, hy] = kp(760, 1110, 860, 408, 366);
		return (
			<BG>
				<Krog x={760} y={1110} h={860} p={V({right: 'chin', mouth: 'o', eyes: 'closed', brow: 'raised'})} />
				<At x={hx - 10} y={hy - 80} rot={-35}><EarSpoon h={180} /></At>
				<At x={hx + 60} y={hy + 40}><Drop s={1} /></At>
				<At x={hx + 90} y={hy + 120}><Drop s={0.8} /></At>
				<At x={hx + 50} y={hy + 190}><Drop s={0.7} /></At>
				<At x={1440} y={420}><Sym kind="hearts" s={1.6} /></At>
				<Word text="SOUP: GOOD" x={1460} y={660} size={110} />
			</BG>
		);
	},
	// "Not for soup, Krog. Look at the size of these tools."
	k03_1: () => {
		const [fx, fy] = kp(1150, 1720, 1520, 550, 84, true);
		return (
			<BG>
				<Krog x={1150} y={1720} h={1520} p={V({right: 'fistUp', mouth: 'frown', eyes: 'side', brow: 'worried', flip: true})} />
				<At x={fx - 110} y={fy + 170} rot={-150}><EarSpoon h={280} /></At>
				<At x={1500} y={460}><Sym kind="sweat" s={1.0} /></At>
				<At x={260} y={430} rot={30}><PointHand w={600} /></At>
			</BG>
		);
	},
	// "A Viking could carry his own bathroom on his belt."
	k03_2: () => {
		const s = 820 / 300;
		const bx = 640;
		const by = 1070 - 820 + 238 * s;
		return (
			<BG>
				<Base x={bx} y={1070}><Roman kind="viking" h={820} mouth="smile" /></Base>
				<At x={bx - 110} y={by + 70} rot={8}><Comb w={170} /></At>
				<Base x={bx + 20} y={by + 230}><Tweezers h={230} /></Base>
				<Base x={bx + 110} y={by + 240}><EarSpoon h={240} /></Base>
				<Word text="=" x={1110} y={680} size={200} />
				<Base x={1460} y={1070}><Door /></Base>
				<T text="MOBILE BATHROOM" y={110} />
			</BG>
		);
	},
	// KROG: "Krog clean nail."
	k04_1: () => {
		const [fx, fy] = kp(620, 1720, 1520, 550, 84);
		return (
			<BG>
				<Krog x={620} y={1720} h={1520} p={V({right: 'fistUp', mouth: 'o', eyes: 'side', brow: 'worried'})} />
				<At x={fx} y={fy - 40}><OpenHand s={1.0} /></At>
				<At x={fx + 200} y={fy - 180} rot={-35}><NailCleaner h={300} /></At>
				<At x={1640} y={220} rot={-20}><Fly s={1.1} trail /></At>
				<Label text="bye" x={1780} y={130} size={64} />
			</BG>
		);
	},
	// KROG: "Krog find old berry."
	k04_2: () => (
		<BG>
			<At x={820} y={700} rot={45}><NailCleaner h={900} /></At>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M1020,360 C1000,280 1080,230 1150,250 C1230,270 1250,350 1210,410 C1170,460 1060,450 1020,360 Z" fill="#5B2A4E" stroke={INK} strokeWidth={10} />
				<path d="M1060,320 C1090,340 1120,320 1150,340 M1070,380 C1110,370 1140,400 1190,380 M1120,280 C1130,300 1150,300 1170,290" fill="none" stroke={INK} strokeWidth={6} />
				<path d="M1150,250 L1170,200" stroke="#5E6B48" strokeWidth={10} />
			</svg>
			<At x={1440} y={250}><Fly s={1.0} /></At>
			<Label text="BERRY: 3 YEARS OLD" x={1400} y={820} size={96} />
		</BG>
	),
	// KROG: "Krog find lunch."
	k04_3: () => (
		<BG>
			<Krog x={620} y={1110} h={860} p={V({right: 'thumb', mouth: 'grin'})} />
			<At x={1420} y={560}><Counter label="FLIES" from="4" to="3" /></At>
			<At x={1700} y={200} rot={-20}><Fly s={1.0} trail /></At>
		</BG>
	),
	// "Now the looks. Vikings used strong lye soap,"
	l01_1: () => (
		<BG>
			<At x={860} y={640}><SoapBar w={900} /></At>
			<At x={1460} y={440} rot={8}><Warn s={1.4} /></At>
			<At x={1460} y={680} rot={8}><div style={{fontFamily: BIG, fontSize: 90, color: RED, WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'}}>STRONG</div></At>
			<T text="LYE SOAP" y={130} size={110} />
		</BG>
	),
	// "and it did two jobs. It bleached hair and beards blond,"
	l01_2: () => (
		<BG>
			<Base x={960} y={1110}><VikingBust w={760} beard="split" /></Base>
			<Label text="before" x={430} y={760} size={86} />
			<At x={560} y={840} rot={20}><Arrow w={120} /></At>
			<Label text="after" x={1490} y={760} size={86} />
			<At x={1360} y={840} rot={160}><Arrow w={120} /></At>
			<T text="BLEACHED BLOND" y={110} />
		</BG>
	),
	// "and it helped against lice."
	l01_3: () => (
		<BG>
			<Base x={480} y={1060}><Roman kind="viking" h={760} mouth="smile" /></Base>
			<Base x={1020} y={1060}><Louse s={2} bag /></Base>
			<Base x={1340} y={1060}><Louse s={2} bag /></Base>
			<Base x={1660} y={1060}><Louse s={2} bag /></Base>
			<At x={860} y={990}><Sym kind="motion" s={0.8} /></At>
			<T text="LICE: LEAVING" x={1260} y={160} />
		</BG>
	),
	// KROG: "Krog hair now yellow."
	l02_1: () => {
		const [tx, ty] = kh(760, 1110, 860, 352, 70);
		return (
			<BG>
				<KX x={760} y={1110} h={860} p={V({right: 'point', mouth: 'grin', brow: 'raised'})} head={<YellowHair />} />
				<At x={tx - 200} y={ty + 20}><Sparkle s={1.0} /></At>
				<At x={tx + 230} y={ty - 10}><Sparkle s={0.8} /></At>
				<Label text="YELLOW!" x={1500} y={360} size={110} />
				<At x={1250} y={410} rot={170}><Arrow w={200} /></At>
			</BG>
		);
	},
	// KROG: "Krog look like sun. Lice sad."
	l02_2: () => {
		const [cx, cy] = kh(960, 1720, 1520, 352, 200);
		return (
			<BG>
				<At x={cx} y={cy}>
					<Svg w={1400} h={1400} vb="-700 -700 1400 1400">
						{Array.from({length: 14}, (_, i) => {
							const a = (i / 14) * Math.PI * 2;
							const r1 = 340;
							const r2 = 620;
							const da = 0.09;
							return <path key={i} d={`M${Math.cos(a - da) * r1},${Math.sin(a - da) * r1} L${Math.cos(a) * r2},${Math.sin(a) * r2} L${Math.cos(a + da) * r1},${Math.sin(a + da) * r1} Z`} fill="#FFD23F" stroke={INK} strokeWidth={8} />;
						})}
					</Svg>
				</At>
				<KX x={960} y={1720} h={1520} p={V({shades: true, mouth: 'grin'})} head={<YellowHair />} />
				<Pop at={45} x={250} y={1060}><Louse s={1.6} bag sad /></Pop>
				<Pop at={45} x={250} y={820}><Word text="lice: sad" x={0} y={0} size={70} /></Pop>
			</BG>
		);
	},
	// "The traveller al-Tartushi visited the Viking town of Hedeby in the tenth century."
	l03_1: () => (
		<BG>
			<Base x={1460} y={1070}><Signpost text="HEDEBY" /></Base>
			<Base x={640} y={1070}><Roman kind="traveller" h={800} arm="out" mouth="smile" /></Base>
			<At x={950} y={740} rot={-8}>
				<Svg w={200} h={150}>
					<path d="M100,20 C70,4 20,4 6,14 V140 C20,130 70,130 100,146 C130,130 180,130 194,140 V14 C180,4 130,4 100,20 Z" fill="#FFFDF4" stroke={INK} strokeWidth={7} />
					<path d="M100,20 V146 M30,50 H80 M30,80 H76 M120,50 H170 M120,80 H164" stroke={INK} strokeWidth={5} />
				</Svg>
			</At>
			<T text="AL-TARTUSHI, 10TH C." y={110} size={88} />
		</BG>
	),
	// "He wrote that men and women there wore eye makeup."
	l03_2: () => (
		<BG>
			<Base x={520} y={1130}><VikingBust w={820} liner /></Base>
			<Base x={1400} y={1130}><VikingBust w={820} woman liner /></Base>
			<T text="EYE MAKEUP: BOTH" y={110} />
		</BG>
	),
	// KROG: "Krog wear eye paint."
	l04_1: () => {
		const [ex, ey] = kh(1000, 1720, 1520, 420, 176);
		return (
			<BG>
				<KX x={1000} y={1720} h={1520} p={V({mouth: 'smirk', brow: 'raised'})} head={<Liner />} />
				<At x={ex + 120} y={ey - 60}><Sparkle s={1.2} /></At>
				<At x={ex + 200} y={ey + 70}><Sparkle s={0.7} /></At>
			</BG>
		);
	},
	// KROG: "Krog scary now."
	l04_2: () => (
		<BG>
			<KX x={1160} y={1110} h={860} p={V({right: 'fistUp', hold: 'axe', hat: 'viking', mouth: 'open', brow: 'angry'})} head={<Liner />} />
			<Word text="SCARY" x={520} y={420} size={200} big color={RED} />
			<At x={1500} y={600}><Sym kind="vein" s={1.0} /></At>
		</BG>
	),
	// KROG: "Krog also pretty."
	l04_3: () => (
		<BG>
			<KX x={700} y={1060} h={680} p={V({mouth: 'smirk', brow: 'raised'})} head={<Liner />} />
			<At x={980} y={330}><Sym kind="hearts" s={1.1} /></At>
			<At x={1440} y={460} rot={-6}><Bird s={1.4} look="love" flap /></At>
			<At x={1240} y={360}><Sym kind="hearts" s={0.7} /></At>
		</BG>
	),
	// "And the teeth. Some Viking men had horizontal grooves filed into their front teeth."
	l05_1: () => (
		<BG>
			<Base x={960} y={1290}><GroovedTeeth w={1920} /></Base>
			<T text="FILED GROOVES" y={110} />
		</BG>
	),
	// "Skeletons with them turn up in Sweden and on Gotland."
	l05_2: () => (
		<BG>
			<At x={960} y={590}><ScandiMap w={1180} /></At>
			<At x={930} y={700}><Skull s={1.1} /></At>
			<Label text="Sweden" x={930} y={600} size={70} />
			<At x={1170} y={720}><Skull s={1.1} /></At>
			<Label text="Gotland" x={1340} y={660} size={70} />
			<T text="SKELETONS FOUND HERE" y={90} size={84} />
		</BG>
	),
	// "Nobody knows why. Maybe status. Maybe intimidation."
	l05_3: () => (
		<BG>
			<Base x={600} y={1070}><Roman kind="modern" h={800} arm="out" mouth="flat" eyes="wide" /></Base>
			<At x={950} y={760}>
				<Svg w={220} h={220}>
					<path d="M150,150 L210,210" stroke={INK} strokeWidth={26} />
					<path d="M150,150 L210,210" stroke={F.club} strokeWidth={14} />
					<circle cx={90} cy={90} r={76} fill="#DDEFF8" stroke={INK} strokeWidth={12} />
				</Svg>
			</At>
			<Base x={1280} y={1070}><Skull s={2.6} /></Base>
			<At x={640} y={160}><Sym kind="qq" s={1.2} /></At>
			<Pop at={30} x={1300} y={720}><Word text="status?" x={0} y={0} size={72} /></Pop>
			<Pop at={66} x={1620} y={560}><Word text="scary?" x={0} y={0} size={72} /></Pop>
			<T text="WHY? NOBODY KNOWS" x={1240} y={130} />
		</BG>
	),
	// KROG: "Krog not file teeth."
	l06_1: () => {
		const [hx, hy] = kh(760, 1720, 1520, 352, 200);
		return (
			<BG>
				<Krog x={760} y={1720} h={1520} p={V({mouth: 'open', eyes: 'wide', brow: 'worried'})} />
				<At x={hx} y={hy}><ShakeLines s={1.9} /></At>
				<At x={1560} y={600} rot={-20}><File w={560} /></At>
				<At x={1560} y={600}><RedX w={420} h={420} /></At>
			</BG>
		);
	},
	// KROG: "Krog teeth already have grooves. From rock."
	l06_2: () => {
		const [mx, my] = kh(560, 1110, 860, 355, 262);
		return (
			<BG>
				<Krog x={560} y={1110} h={860} p={V({right: 'shrug', hold: 'rock', mouth: 'grin', eyes: 'small'})} />
				<svg width={1920} height={1080} style={{position: 'absolute'}}>
					<path d={`M${mx + 40},${my} L1150,520`} stroke={INK} strokeWidth={6} strokeDasharray="18 14" />
				</svg>
				<At x={1440} y={480}>
					<div style={{width: 600, height: 600, borderRadius: 300, overflow: 'hidden', border: `12px solid ${INK}`, background: F.skin, position: 'relative'}}>
						<div style={{position: 'absolute', left: -310, top: 30}}><GroovedTeeth w={1200} rocks skin={F.skin} hair={F.skin} /></div>
					</div>
				</At>
				<Label text="from rock" x={1440} y={860} size={90} />
			</BG>
		);
	},
};
export const _unusedB = [Bowl, Word];
