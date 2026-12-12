import React from 'react';
// Builder group B: chapters "battle one" (b..), "truck" (t..) and "retreat" (r..). Every key = shot id from shots.json.
import {BG, T, Arrow, Krog, Word, Roman, Bubble, Sym, At, Pop, Board, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import type {RomanKind} from '../kit';
import {Emu, LewisGun, Truck, Fence, Crate, Paper, Medal, EMU, EMU_NECK} from './props';

const LW = 8;
const RED = '#C8202A';
const GOLD = '#E8B923';
const DIRT = '#B88A55';
const DIRT_D = '#8A6238';
const BUSH = '#6E9A4A';
const SKY = '#7EC8E3';
const HELMET = '#7A7A52';
const TRUCK_G = '#3E6E5A';
const DUST = '#E2D3A8';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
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

// Krog in this group: always the digger uniform + slouch hat.
const D = (p: KrogFlatProps = {}): KrogFlatProps => ({costume: 'digger', hat: 'slouch', ...p});

// Krog + svg overlay in KrogFlat Head coords (eyes 330,184 / 374,184, dome top 352,118, mouth ~355,250)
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

// Emu placed by feet (x = centre, y = feet), overlay in the emu's own 260x400 viewBox (head at 72,48)
type EP = {pose?: 'stand' | 'run' | 'smug'; flip?: boolean; medal?: boolean; eyes?: 'dot' | 'wide' | 'half'};
const EX: React.FC<{x: number; y: number; w: number; e?: EP; over?: React.ReactNode}> = ({x, y, w, e = {}, over}) => {
	const h = (w * 400) / 260;
	const box: React.CSSProperties = {position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h};
	return (
		<>
			<div style={box}>
				<Emu w={w} {...e} />
			</div>
			{over && (
				<div style={box}>
					<svg viewBox="0 0 260 400" width="100%" height="100%" style={{overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
						<g transform={e.flip ? 'translate(260 0) scale(-1 1)' : undefined}>{over}</g>
					</svg>
				</div>
			)}
		</>
	);
};
// screen point of an emu viewBox point
const ep = (x: number, y: number, w: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = w / 260;
	return [x - w / 2 + (flip ? 260 - vx : vx) * k, y - 400 * k + vy * k];
};

// tiny army helmet on an emu head (emu vb)
const EmuHelmet = () => (
	<g>
		<ellipse cx={72} cy={30} rx={50} ry={9} fill={HELMET} stroke={INK} strokeWidth={5} />
		<path d="M42,30 C42,-2 102,-2 102,30 Z" fill={HELMET} stroke={INK} strokeWidth={5} />
	</g>
);
// slouch hat on an emu head (emu vb)
const EmuSlouch = () => (
	<g>
		<path d="M10,30 C24,16 120,16 134,30 C120,42 24,42 10,30 Z" fill="#8F7A4A" stroke={INK} strokeWidth={5} />
		<path d="M40,28 C40,-6 104,-6 104,28 Z" fill="#8F7A4A" stroke={INK} strokeWidth={5} />
		<path d="M41,20 C60,16 84,16 103,20" fill="none" stroke="#5A4A2A" strokeWidth={6} />
		<path d="M104,28 C114,10 126,0 132,2 C134,16 126,28 116,32 Z" fill="#8F7A4A" stroke={INK} strokeWidth={4} />
	</g>
);

// fedora with PRESS card (Roman vb)
const Fedora = () => (
	<g>
		<ellipse cx={100} cy={74} rx={74} ry={13} fill="#6B5A48" stroke={INK} strokeWidth={6} />
		<path d="M56,72 C54,22 146,22 144,72 Z" fill="#6B5A48" stroke={INK} strokeWidth={6} />
		<path d="M100,30 L100,44" stroke={INK} strokeWidth={4} />
		<path d="M57,62 C85,56 115,56 143,62" fill="none" stroke="#2E2620" strokeWidth={9} />
		<rect x={112} y={44} width={34} height={20} fill="#FFFDF4" stroke={INK} strokeWidth={3} transform="rotate(12 129 54)" />
		<text x={129} y={59} textAnchor="middle" fontSize={10} fontFamily="sans-serif" fontWeight={700} fill={INK} transform="rotate(12 129 54)">PRESS</text>
	</g>
);
// closed, laughing eyes over Roman dot eyes (Roman vb)
const LaughEyes = () => (
	<g>
		<circle cx={80} cy={114} r={12} fill={F.skin} />
		<circle cx={120} cy={114} r={12} fill={F.skin} />
		<path d="M68,118 Q80,102 92,118 M108,118 Q120,102 132,118" fill="none" stroke={INK} strokeWidth={6} />
	</g>
);
// spiral eyes (Roman vb)
const Spiral: React.FC<{cx: number; cy: number}> = ({cx, cy}) => (
	<g>
		<circle cx={cx} cy={cy} r={17} fill="#fff" stroke={INK} strokeWidth={4} />
		<path d={`M${cx},${cy} a2,2 0 0 1 4,0 a5,5 0 0 1 -10,0 a8,8 0 0 1 16,0 a11,11 0 0 1 -22,0`} fill="none" stroke={INK} strokeWidth={3} />
	</g>
);

const Star: React.FC<{s?: number; fill?: string}> = ({s = 1, fill = '#FFD23F'}) => (
	<Svg w={80 * s} h={80 * s} vb="-40 -40 80 80">
		<path d="M0,-34 L10,-11 L34,-9 L16,7 L21,32 L0,19 L-21,32 L-16,7 L-34,-9 L-10,-11 Z" fill={fill} stroke={INK} strokeWidth={5} />
	</Svg>
);
const starPath = (cx: number, cy: number, r: number) => {
	const pts: string[] = [];
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI / 2 + (i * Math.PI) / 5;
		const rr = i % 2 ? r * 0.45 : r;
		pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
	}
	return `M${pts.join(' L')} Z`;
};

const BushS: React.FC<{w?: number}> = ({w = 400}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 400 200">
		<path d="M10,196 C0,140 40,110 80,120 C90,60 160,40 200,80 C230,30 320,40 330,100 C380,100 410,160 390,196 Z" fill={BUSH} stroke={INK} strokeWidth={LW} />
		<path d="M120,150 c10,-14 24,-14 30,0 M250,130 c10,-14 24,-14 30,0" fill="none" stroke="#4E7A34" strokeWidth={6} />
	</Svg>
);

const Dust: React.FC<{w?: number}> = ({w = 400}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 400 200">
		<path d="M20,190 C-10,150 20,100 70,110 C80,50 160,40 190,90 C220,30 320,40 320,110 C380,100 410,170 380,190 Z" fill={DUST} stroke={INK} strokeWidth={6} />
		<path d="M110,150 c14,-12 30,-10 36,4 M230,140 c14,-12 30,-10 36,4" fill="none" stroke="#C4B282" strokeWidth={5} />
	</Svg>
);

const Feather: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<Svg w={60 * s} h={150 * s} vb="0 0 60 150">
		<g transform={`rotate(${rot} 30 75)`}>
			<path d="M30,145 C20,110 6,70 14,36 C20,14 30,6 34,4 C46,30 52,70 44,104 C40,122 34,134 30,145 Z" fill={EMU} stroke={INK} strokeWidth={5} />
			<path d="M30,145 C30,100 32,50 34,8" fill="none" stroke="#C9B48A" strokeWidth={3} />
		</g>
	</Svg>
);

// white surrender flag (pole bottom at 30,200)
const WhiteFlag: React.FC<{s?: number}> = ({s = 1}) => (
	<Svg w={170 * s} h={210 * s} vb="0 0 170 210">
		<path d="M30,200 V10" stroke={INK} strokeWidth={14} />
		<path d="M30,200 V10" stroke="#8A5A34" strokeWidth={6} />
		<path d="M34,16 C70,4 100,30 160,16 L156,90 C100,104 70,78 34,92 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
	</Svg>
);

// Lewis gun whose barrel droops (faces right)
const BentGun: React.FC<{w?: number}> = ({w = 600}) => (
	<Svg w={w} h={w * 0.6} vb="0 0 400 240">
		<path d="M290,96 C350,96 370,110 372,150 C374,190 360,220 344,236" fill="none" stroke={INK} strokeWidth={34} />
		<path d="M290,96 C350,96 370,110 372,150 C374,190 360,220 344,236" fill="none" stroke="#4A4A44" strokeWidth={20} />
		<rect x={30} y={76} width={270} height={44} rx={12} fill="#4A4A44" stroke={INK} strokeWidth={8} />
		<ellipse cx={160} cy={66} rx={56} ry={20} fill="#5E5E56" stroke={INK} strokeWidth={7} />
		<path d="M30,98 L0,124 L12,146 L44,120" fill="#8A5A34" stroke={INK} strokeWidth={7} />
		<path d="M380,130 l18,-10 M384,160 l18,4" stroke={INK} strokeWidth={6} />
	</Svg>
);

// motion lines (to the left of something moving right)
const Speed: React.FC<{w?: number; n?: number; gap?: number}> = ({w = 300, n = 3, gap = 60}) => (
	<Svg w={w} h={n * gap} vb={`0 0 ${w} ${n * gap}`}>
		{Array.from({length: n}, (_, i) => <path key={i} d={`M${(i % 2) * 40},${gap / 2 + i * gap} H${w - ((i + 1) % 2) * 50}`} stroke={INK} strokeWidth={9} />)}
	</Svg>
);

// briefing card: grey board with a drawing inside, title on top
const Brief: React.FC<{title: string; size?: number; children: React.ReactNode}> = ({title, size = 120, children}) => (
	<BG>
		<T text={title} y={130} size={size} />
		<At x={960} y={620}>
			<Board w={1240} h={720}>{children}</Board>
		</At>
	</BG>
);
// pinned drawing paper on the board
const Sheet: React.FC<{w?: number; h?: number; children: React.ReactNode}> = ({w = 1000, h = 540, children}) => (
	<div style={{position: 'relative', width: w, height: h, background: '#FFFDF4', border: `8px solid ${INK}`, borderRadius: 10, transform: 'rotate(-1.5deg)'}}>
		{children}
		{[[30, 24], [w - 46, 24]].map(([x, y], i) => (
			<div key={i} style={{position: 'absolute', left: x, top: y - 40, width: 32, height: 32, borderRadius: 16, background: RED, border: `5px solid ${INK}`}} />
		))}
	</div>
);

// bumpy dirt strip, top edge ~y0 of its box
const Bumps: React.FC<{w?: number; h?: number; holes?: boolean}> = ({w = 1920, h = 300, holes = true}) => {
	const n = Math.round(w / 220);
	let d = `M0,${h} L0,60`;
	for (let i = 0; i < n; i++) {
		const x0 = (i * w) / n;
		const x1 = ((i + 1) * w) / n;
		d += ` C${x0 + (x1 - x0) * 0.25},${i % 2 ? -10 : 10} ${x0 + (x1 - x0) * 0.75},${i % 2 ? 10 : -10} ${x1},${i % 3 === 1 ? 80 : 50}`;
	}
	d += ` L${w},${h} Z`;
	return (
		<Svg w={w} h={h} vb={`0 0 ${w} ${h}`}>
			<path d={d} fill={DIRT} stroke={INK} strokeWidth={LW} />
			{holes && Array.from({length: n}, (_, i) => <ellipse key={i} cx={((i + 0.5) * w) / n + (i % 2 ? 30 : -40)} cy={140 + (i % 3) * 40} rx={60} ry={16} fill={DIRT_D} stroke={INK} strokeWidth={5} />)}
			{Array.from({length: n}, (_, i) => <path key={'r' + i} d={`M${((i + 0.2) * w) / n},${230 + (i % 2) * 30} c4,-30 50,-34 56,0 Z`} fill={F.rock} stroke={INK} strokeWidth={5} />)}
		</Svg>
	);
};

// truck with optional crew (Roman figures standing in the bed) and Lewis gun, all in the truck's 600x300 viewBox
const TruckRig: React.FC<{w?: number; crew?: {x: number; h: number; r: RP; over?: React.ReactNode}[]; gun?: boolean; ropes?: boolean}> = ({w = 600, crew = [], gun = true, ropes}) => (
	<svg width={w} height={w / 2} viewBox="0 0 600 300" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		{crew.map((c, i) => (
			<g key={i} transform={`translate(${c.x - (100 * c.h) / 300} ${172 - c.h})`}>
				<Roman {...c.r} h={c.h} />
				{c.over && (
					<g transform={`scale(${c.h / 300})`}>
						<g transform={c.r.flip ? 'translate(200 0) scale(-1 1)' : undefined}>{c.over}</g>
					</g>
				)}
			</g>
		))}
		{gun && (
			<g transform="translate(150 50) scale(0.6)">
				<LewisGun w={380} />
			</g>
		)}
		<Truck w={600} />
		{ropes && <path d="M214,106 L200,162 M262,108 L280,162" stroke="#C9A05A" strokeWidth={6} />}
		{ropes && <path d="M214,106 L200,162 M262,108 L280,162" stroke={INK} strokeWidth={2} strokeDasharray="4 6" />}
	</svg>
);

// ---------------- shots ----------------
export const SHOTS_B: Record<string, React.FC> = {
	// "Briefing three. Battle one."
	b01_1: () => (
		<Brief title="BATTLE ONE">
			<Sheet>
				<Svg w={1000} h={540} vb="0 0 1000 540">
					<rect x={70} y={70} width={860} height={400} rx={14} fill="#EAD58E" stroke={INK} strokeWidth={6} />
					{Array.from({length: 7}, (_, i) => <path key={i} d={`M110,${110 + i * 52} H890`} stroke="#C9A05A" strokeWidth={6} strokeDasharray="22 14" />)}
					<path d="M70,470 H930" stroke={INK} strokeWidth={6} />
					{[120, 300, 480, 660, 840].map((x) => <path key={x} d={`M${x},470 V430`} stroke="#8A5A34" strokeWidth={10} />)}
					{/* emu tracks to the X */}
					{[[220, 400], [300, 360], [380, 330], [460, 290], [540, 270]].map(([x, y], i) => (
						<path key={i} d={`M${x},${y} l-14,-16 M${x},${y} l0,-22 M${x},${y} l14,-16`} stroke={INK} strokeWidth={5} />
					))}
					<path d="M610,180 L730,300 M730,180 L610,300" stroke={RED} strokeWidth={22} />
					<text x={790} y={190} fontFamily={HAND} fontSize={54} fill={INK}>emus</text>
				</Svg>
			</Sheet>
		</Brief>
	),
	// "the soldiers spotted a big group of emus"
	b01_2: () => {
		const bino = (
			<g>
				<rect x={64} y={98} width={30} height={30} rx={8} fill="#3A3A3A" stroke={INK} strokeWidth={4} />
				<rect x={106} y={98} width={30} height={30} rx={8} fill="#3A3A3A" stroke={INK} strokeWidth={4} />
				<rect x={92} y={106} width={16} height={12} fill="#3A3A3A" stroke={INK} strokeWidth={3} />
			</g>
		);
		const flock: [number, number, number, boolean][] = [
			[1180, 770, 96, false], [1290, 760, 90, true], [1390, 776, 100, false], [1500, 762, 92, false], [1600, 772, 98, true], [1700, 760, 90, false], [1250, 800, 104, false], [1450, 806, 106, true], [1650, 802, 100, false],
		];
		return (
			<BG>
				{flock.map(([x, y, w, fl], i) => (
					<EX key={i} x={x} y={y} w={w} e={{flip: fl}} />
				))}
				<Layer>
					<path d="M1100,820 C1300,808 1500,812 1780,820" fill="none" stroke={DIRT_D} strokeWidth={6} />
				</Layer>
				<RX x={330} y={1000} h={420} r={{kind: 'digger', arm: 'up', mouth: 'flat'}} over={bino} />
				<RX x={600} y={1000} h={420} r={{kind: 'digger', arm: 'up', mouth: 'o'}} over={bino} />
				<Base x={470} y={1080}><Fence w={860} /></Base>
			</BG>
		);
	},
	// "herd them toward the guns"
	b01_3: () => {
		const flag = (
			<g>
				<path d="M40,104 L40,-70" stroke={INK} strokeWidth={10} />
				<path d="M40,104 L40,-70" stroke="#8A5A34" strokeWidth={4} />
				<path d="M38,-68 C10,-80 -20,-56 -60,-68 L-58,-12 C-20,0 10,-24 38,-14 Z" fill={RED} stroke={INK} strokeWidth={5} />
			</g>
		);
		return (
			<BG>
				<RX x={520} y={1060} h={740} r={{kind: 'farmer', arm: 'up', mouth: 'scream', eyes: 'wide'}} over={flag} />
				<At x={760} y={420}><Sym kind="sweat" s={0.5} /></At>
				{/* sign: guns this way */}
				<Base x={980} y={1060}>
					<Svg w={330} h={520} vb="0 0 330 520">
						<path d="M200,520 V120" stroke={INK} strokeWidth={26} />
						<path d="M200,520 V120" stroke="#8A5A34" strokeWidth={14} />
						<path d="M10,80 L70,20 H320 V140 H70 Z" fill="#FFFDF4" stroke={INK} strokeWidth={LW} />
						<text x={190} y={106} textAnchor="middle" fontFamily={BIG} fontSize={66} fill={INK}>GUNS</text>
					</Svg>
				</Base>
				<EX x={1340} y={1050} w={230} e={{flip: true}} />
				<EX x={1560} y={1040} w={220} e={{flip: true}} />
				<EX x={1780} y={1055} w={235} e={{flip: true}} />
			</BG>
		);
	},
	// "The emus did not cooperate."
	b01_4: () => (
		<BG>
			<Layer>
				<path d="M1010,1120 C990,900 930,760 940,600" fill="none" stroke={INK} strokeWidth={170} />
				<path d="M1010,1120 C990,900 930,760 940,600" fill="none" stroke={EMU_NECK} strokeWidth={146} />
				{/* open beak (yawn) */}
				<g transform="translate(-60 0)">
				<path d="M790,440 L560,360 L575,600 L790,520 Z" fill="#C85A6A" stroke={INK} strokeWidth={LW} />
				<path d="M720,490 C680,510 640,540 610,560" fill="none" stroke="#E07A8A" strokeWidth={26} />
				<path d="M810,360 L470,300 L800,455 Z" fill="#4A4A4A" stroke={INK} strokeWidth={LW} />
				<path d="M800,505 L490,660 L810,585 Z" fill="#4A4A4A" stroke={INK} strokeWidth={LW} />
				</g>
				<ellipse cx={940} cy={460} rx={260} ry={230} fill={EMU} stroke={INK} strokeWidth={10} />
				<path d="M840,250 l-20,-60 M900,236 l0,-64 M960,240 l20,-60" stroke={INK} strokeWidth={10} />
				<path d="M900,560 l14,40 M1000,540 l10,44 M1080,470 l20,36" stroke="#3A2E24" strokeWidth={9} />
				{/* half-closed eye */}
				<circle cx={950} cy={390} r={56} fill="#E8A030" stroke={INK} strokeWidth={7} />
				<circle cx={940} cy={404} r={20} fill={INK} />
				<path d="M890,396 A60,60 0 0 1 1010,396 Z" fill={EMU} stroke={INK} strokeWidth={7} />
				<path d="M884,398 L1016,398" stroke={INK} strokeWidth={10} />
			</Layer>
			<Word text="*yawn*" x={330} y={180} size={90} rot={-8} />
		</BG>
	),
	// KROG: "Bird no listen. Krog say come here."
	b02_1: () => {
		const x = 640, y = 1110, h = 860;
		const [mx, my] = kp(x, y, h, 410, 290);
		const [hx, hy] = kp(x, y, h, 616, 356);
		const k = h / 700;
		const bell = 262 * k;
		return (
			<BG>
				<KX x={x} y={y} h={h} talk p={D({right: 'point', mouth: 'open', eyes: 'squint', brow: 'angry', dirt: true})} />
				<Layer>
					<path d={`M${hx - 20},${hy} L${hx - 10},${my + 40}`} stroke={INK} strokeWidth={22} />
					<path d={`M${mx},${my - 22} L${mx + bell},${my - 80} L${mx + bell},${my + 80} L${mx},${my + 22} Z`} fill="#D9D2C2" stroke={INK} strokeWidth={LW} />
					<ellipse cx={mx + bell} cy={my} rx={26} ry={80} fill="#B8B09E" stroke={INK} strokeWidth={LW} />
					<rect x={mx - 26} y={my - 24} width={30} height={48} rx={8} fill="#5A5A5A" stroke={INK} strokeWidth={6} />
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M${mx + bell + 60 + i * 50},${my - 70 - i * 20} Q${mx + bell + 90 + i * 50},${my} ${mx + bell + 60 + i * 50},${my + 70 + i * 20}`} fill="none" stroke={INK} strokeWidth={9} />
					))}
				</Layer>
				<EX x={1600} y={1060} w={330} e={{flip: true, eyes: 'half'}} />
			</BG>
		);
	},
	// KROG: "Bird say no."
	b02_2: () => (
		<BG>
			<EX x={620} y={1080} w={480} e={{flip: true, pose: 'smug'}} />
			<At x={1082} y={261}>
				<Bubble text="NO" w={560} size={200} big />
			</At>
		</BG>
	),
	// "Instead the flock split into small groups"
	b03_1: () => {
		const groups: [number, number, number][] = [
			[420, 260, -140], [1480, 240, -40], [1640, 780, 30], [960, 920, 90], [300, 800, 150],
		];
		const top = (x: number, y: number, rot: number, k: number) => (
			<g key={k} transform={`translate(${x} ${y}) rotate(${rot})`}>
				<ellipse cx={0} cy={0} rx={40} ry={30} fill={EMU} stroke={INK} strokeWidth={6} />
				<path d="M-20,-8 l10,10 M6,-14 l8,12 M-6,10 l10,8" stroke="#3A2E24" strokeWidth={4} />
				<path d="M30,0 L62,0" stroke={INK} strokeWidth={16} />
				<path d="M30,0 L62,0" stroke={EMU_NECK} strokeWidth={8} />
				<circle cx={68} cy={0} r={13} fill={EMU} stroke={INK} strokeWidth={5} />
				<path d="M80,-5 L96,0 L80,5 Z" fill="#3A3A3A" stroke={INK} strokeWidth={3} />
			</g>
		);
		return (
			<BG>
				<Layer>
					<circle cx={960} cy={540} r={150} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="20 16" />
					{groups.map(([gx, gy], i) => {
						const ang = Math.atan2(gy - 540, gx - 960);
						const sx = 960 + Math.cos(ang) * 170, sy = 540 + Math.sin(ang) * 170;
						const ex = gx - Math.cos(ang) * 150, ey = gy - Math.sin(ang) * 150;
						const hx1 = ex - Math.cos(ang - 0.5) * 40, hy1 = ey - Math.sin(ang - 0.5) * 40;
						const hx2 = ex - Math.cos(ang + 0.5) * 40, hy2 = ey - Math.sin(ang + 0.5) * 40;
						return <path key={i} d={`M${sx},${sy} L${ex},${ey} M${hx1},${hy1} L${ex},${ey} L${hx2},${hy2}`} fill="none" stroke={INK} strokeWidth={10} />;
					})}
					{groups.map(([gx, gy, r], i) => (
						<g key={i}>
							{top(gx - 50, gy - 30, r, 0)}
							{top(gx + 50, gy - 10, r + 8, 1)}
							{top(gx - 10, gy + 50, r - 6, 2)}
						</g>
					))}
				</Layer>
			</BG>
		);
	},
	// "and scattered across the bush."
	b03_2: () => (
		<BG>
			<EX x={300} y={640} w={120} e={{eyes: 'half'}} />
			<Base x={300} y={700}><BushS w={380} /></Base>
			<EX x={1620} y={560} w={110} e={{flip: true, eyes: 'half'}} />
			<Base x={1620} y={620}><BushS w={340} /></Base>
			<EX x={1700} y={960} w={150} e={{flip: true}} />
			<Base x={1720} y={1040}><BushS w={440} /></Base>
			<EX x={180} y={1000} w={140} />
			<Base x={190} y={1070}><BushS w={420} /></Base>
			<Layer>
				<path d="M700,1010 C700,1060 1220,1060 1220,1010" fill="none" stroke={INK} strokeWidth={9} />
				<path d="M1220,1010 C1220,975 1100,960 1000,958" fill="none" stroke={INK} strokeWidth={9} strokeDasharray="22 16" />
				<path d="M1240,990 L1220,1020 L1196,994" fill="none" stroke={INK} strokeWidth={9} />
			</Layer>
			<RX x={960} y={1040} h={700} r={{kind: 'digger', mouth: 'o', eyes: 'wide', arm: 'up'}} />
			<At x={1280} y={340}><Sym kind="qq" s={1.1} /></At>
		</BG>
	),
	// "Then a gun jammed"
	b03_3: () => (
		<BG>
			<Base x={880} y={920}><LewisGun w={1300} /></Base>
			<Layer>
				{[[1560, 420, 40], [1610, 350, 55], [1580, 260, 70], [1660, 190, 60]].map(([x, y, r], i) => (
					<circle key={i} cx={x} cy={y} r={r} fill="#C9CDD0" stroke={INK} strokeWidth={6} />
				))}
				<path d="M1010,560 L1080,700" stroke={INK} strokeWidth={5} />
			</Layer>
			<At x={1080} y={760} rot={6}>
				<div style={{background: RED, border: `8px solid ${INK}`, borderRadius: 12, padding: '6px 26px', fontFamily: BIG, fontSize: 72, color: '#fff', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>JAMMED</div>
			</At>
		</BG>
	),
	// "only about a dozen birds" ... "the emus did not even need weapons."
	b03_4: () => (
		<BG>
			<T text="12 BIRDS" y={120} size={120} />
			<At x={820} y={600}>
				<Board w={1060} h={640}>
					<div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 120px)', gap: '30px 30px'}}>
						{Array.from({length: 12}, (_, i) => (
							<div key={i} style={{display: 'flex', justifyContent: 'center', height: 180, position: 'relative'}}>
								<Pop at={3 + i * 3} x={60} y={180}><Feather s={1.15} rot={i % 2 ? 10 : -10} /></Pop>
							</div>
						))}
					</div>
				</Board>
			</At>
			<Pop at={110} x={1650} y={1040}>
				<Emu w={280} pose="smug" />
			</Pop>
		</BG>
	),
	// KROG: "Gun broke. Krog fix gun."
	b04_1: () => {
		const x = 720, y = 1110, h = 860;
		const [px, py] = kp(x, y, h, 640, 292);
		return (
			<BG>
				<KX x={x} y={y} h={h} talk p={D({right: 'shrug', mouth: 'frown', eyes: 'side', brow: 'worried'})} />
				<div style={{position: 'absolute', left: px - 40, top: py - 158}}>
					<BentGun w={520} />
				</div>
				<At x={430} y={330}><Sym kind="sweat" s={0.7} /></At>
			</BG>
		);
	},
	// KROG: "Krog hit gun with rock."
	b04_2: () => (
		<BG>
			<KX x={760} y={1440} h={1120} talk p={D({right: 'fistUp', left: 'fistUp', mouth: 'grin', eyes: 'closed', hold: 'bigRock'})} />
			<Base x={1560} y={1060}><BentGun w={520} /></Base>
			<At x={1560} y={680}><Sym kind="stars" s={1.2} /></At>
		</BG>
	),
	// "Briefing four. Battle two."
	t01_1: () => (
		<Brief title="BATTLE TWO">
			<Sheet>
				<div style={{position: 'absolute', left: 140, top: 80}}>
					<Truck w={640} gun />
				</div>
				<div style={{position: 'absolute', left: 820, top: 300}}>
					<Svg w={140} h={60} vb="0 0 140 60"><path d="M0,30 H110 M84,6 L120,30 L84,54" fill="none" stroke={INK} strokeWidth={10} /></Svg>
				</div>
				<Word text="go!" x={890} y={240} size={80} />
			</Sheet>
		</Brief>
	),
	// "mount a gun on a truck"
	t01_2: () => (
		<BG>
			<Base x={960} y={1000}>
				<TruckRig w={1300} ropes crew={[{x: 252, h: 205, r: {kind: 'digger', mouth: 'flat'}}]} />
			</Base>
		</BG>
	),
	// "and chase them down."
	t01_3: () => (
		<BG>
			<At x={170} y={520}><Speed w={260} n={4} gap={80} /></At>
			<RX x={720} y={1080} h={900} r={{kind: 'digger', arm: 'out', mouth: 'scream', eyes: 'angry'}} />
			<Base x={1100} y={1110}><LewisGun w={900} /></Base>
			<Layer>
				<rect x={-20} y={950} width={1960} height={150} fill="#7A5A3A" stroke={INK} strokeWidth={LW} />
				<path d="M-20,1010 H1940" stroke={INK} strokeWidth={5} />
				{[300, 800, 1300, 1800].map((x) => <circle key={x} cx={x} cy={980} r={9} fill={INK} />)}
			</Layer>
		</BG>
	),
	// "assuming the birds agree to run on a smooth road."
	t01_4: () => (
		<BG>
			<Base x={700} y={900}>
				<Svg w={760} h={700} vb="0 0 760 700">
					<path d="M380,700 V250" stroke={INK} strokeWidth={40} />
					<path d="M380,700 V250" stroke="#8A5A34" strokeWidth={24} />
					<rect x={20} y={40} width={720} height={250} rx={20} fill="#FFFDF4" stroke={INK} strokeWidth={10} />
					<text x={380} y={150} textAnchor="middle" fontFamily={BIG} fontSize={100} fill={INK}>SMOOTH</text>
					<text x={380} y={260} textAnchor="middle" fontFamily={BIG} fontSize={100} fill={INK}>ROAD</text>
					<path d="M40,60 L720,270 M720,60 L40,270" stroke={RED} strokeWidth={18} opacity={0.9} />
				</Svg>
			</Base>
			<At x={960} y={960}><Bumps w={1960} h={260} /></At>
		</BG>
	),
	// KROG: "Krog drive truck! Brrm brrm."
	t02_1: () => {
		const x = 900, y = 1110, h = 860;
		return (
			<BG>
				<At x={170} y={420}><Speed w={240} n={4} gap={70} /></At>
				<KX x={x} y={y} h={h} talk p={D({right: 'fistUp', mouth: 'open', eyes: 'wide', dirt: true})} />
				<Layer>
					{/* hat flapping lines */}
					<path d="M560,250 q-40,-20 -80,0 M560,300 q-50,-16 -100,4 M1160,230 q40,-24 80,-4" fill="none" stroke={INK} strokeWidth={8} />
					{/* dashboard */}
					<path d="M300,1100 L330,990 C600,960 1200,960 1500,990 L1530,1100 Z" fill={TRUCK_G} stroke={INK} strokeWidth={LW} />
					<path d="M880,1000 L860,920" stroke={INK} strokeWidth={30} />
					<path d="M880,1000 L860,920" stroke="#5A5A5A" strokeWidth={16} />
					<ellipse cx={850} cy={900} rx={240} ry={60} fill="none" stroke={INK} strokeWidth={46} />
					<ellipse cx={850} cy={900} rx={240} ry={60} fill="none" stroke="#3A3A3A" strokeWidth={28} />
					<path d="M630,900 H1070 M850,900 L860,950" stroke={INK} strokeWidth={14} />
					<circle cx={1300} cy={1040} r={36} fill="#FFFDF4" stroke={INK} strokeWidth={6} />
					<path d="M1300,1040 L1326,1018" stroke={RED} strokeWidth={6} />
				</Layer>
				<Word text="brrm brrm" x={1550} y={260} size={100} rot={-6} />
			</BG>
		);
	},
	// KROG: "Krog have no license."
	t02_2: () => (
		<BG>
			<T text="LICENSE: NONE" y={120} size={120} />
			<At x={960} y={620}>
				<div style={{position: 'relative', width: 1100, height: 640, background: '#FFFDF4', border: `10px solid ${INK}`, borderRadius: 36, overflow: 'hidden', transform: 'rotate(-2deg)'}}>
					<div style={{height: 120, background: '#4E78A8', borderBottom: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 70, color: '#fff', WebkitTextStroke: `3px ${INK}`, paintOrder: 'stroke fill'}}>DRIVER LICENSE</div>
					<div style={{position: 'absolute', left: 60, top: 180, width: 360, height: 400, background: '#E9E1C8', border: `8px solid ${INK}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Svg w={260} h={190} vb="0 0 150 110">
							<path d="M15,100 C0,70 20,30 55,18 C90,5 135,25 142,60 C150,95 120,104 80,104 C50,106 25,106 15,100 Z" fill={F.rock} stroke={INK} strokeWidth={6} />
							<circle cx={60} cy={55} r={6} fill={INK} />
							<circle cx={95} cy={55} r={6} fill={INK} />
							<path d="M62,80 Q78,90 94,80" fill="none" stroke={INK} strokeWidth={5} />
						</Svg>
					</div>
					<div style={{position: 'absolute', left: 480, top: 200, fontFamily: HAND, fontSize: 80, color: INK}}>name: krog</div>
					{[340, 420, 500].map((t) => <div key={t} style={{position: 'absolute', left: 480, top: t, width: 520, height: 14, background: '#C9C0A8', borderRadius: 7}} />)}
				</div>
			</At>
		</BG>
	),
	// "They did not. The emus ran across rough ground,"
	t03_1: () => (
		<BG>
			<At x={960} y={860}><Bumps w={1980} h={480} /></At>
			<Base x={1250} y={690}><Dust w={260} /></Base>
			<EX x={1420} y={680} w={110} e={{pose: 'run', flip: true, eyes: 'half'}} />
			<Base x={1490} y={700}><Dust w={220} /></Base>
			<EX x={1640} y={690} w={100} e={{pose: 'run', flip: true, eyes: 'half'}} />
			<EX x={1780} y={676} w={96} e={{pose: 'run', flip: true, eyes: 'half'}} />
		</BG>
	),
	// "the truck bounced like a bad mattress,"
	t03_2: () => {
		const hatHold = <circle cx={40} cy={96} r={14} fill={F.skin} stroke={INK} strokeWidth={5} />;
		return (
			<BG>
				<At x={960} y={1000}><Bumps w={1980} h={200} holes={false} /></At>
				<Layer>
					<ellipse cx={980} cy={990} rx={420} ry={26} fill={DIRT_D} opacity={0.6} />
					{[640, 1300].map((x) => (
						<g key={x}>
							<path d={`M${x - 60},950 l-20,-40 M${x},940 l0,-44 M${x + 60},950 l20,-40`} stroke={INK} strokeWidth={8} />
						</g>
					))}
				</Layer>
				<At x={190} y={520}><Speed w={260} n={4} gap={80} /></At>
				<div style={{position: 'absolute', left: 380, top: 220, transform: 'rotate(-9deg)', transformOrigin: '50% 50%'}}>
					<TruckRig
						w={1200}
						crew={[
							{x: 100, h: 165, r: {kind: 'digger', arm: 'up', mouth: 'scream', eyes: 'wide'}, over: hatHold},
							{x: 250, h: 175, r: {kind: 'digger', arm: 'up', mouth: 'scream', eyes: 'wide'}, over: hatHold},
						]}
					/>
				</div>
			</BG>
		);
	},
	// "and the gunner could not aim."
	t03_3: () => (
		<BG>
			<RX x={900} y={1330} h={1300} r={{kind: 'digger', arm: 'out', mouth: 'scream'}} over={<g><Spiral cx={80} cy={114} /><Spiral cx={120} cy={114} /></g>} />
			<Base x={1060} y={1350}><LewisGun w={1150} /></Base>
			<At x={380} y={300}><Sym kind="stars" s={1.1} /></At>
			<At x={1460} y={250}><Sym kind="stars" s={1.1} /></At>
		</BG>
	),
	// "A bird. Outran a truck."
	t03_4: () => (
		<BG>
			<Base x={440} y={970}><Dust w={760} /></Base>
			<Base x={450} y={950} rot={-4}><TruckRig w={560} crew={[{x: 252, h: 175, r: {kind: 'digger', mouth: 'o'}}]} /></Base>
			<Base x={130} y={990}><Dust w={300} /></Base>
			<Layer>
				<path d="M820,990 C1100,1000 1400,996 1800,990" fill="none" stroke={DIRT_D} strokeWidth={6} />
			</Layer>
			<EX x={1560} y={990} w={300} e={{pose: 'smug'}} />
		</BG>
	),
	// KROG: "Bird fast. Truck slow. Krog hold on tight."
	t04_1: () => (
		<BG>
			<EX x={1560} y={1020} w={380} e={{pose: 'run', flip: true, eyes: 'half'}} />
			<At x={1220} y={430}><Speed w={200} n={3} gap={70} /></At>
			<KX x={780} y={1060} h={860} talk p={D({right: 'fistUp', mouth: 'o', eyes: 'wide', brow: 'worried', lean: -6})} />
			<Layer>
				<rect x={-20} y={830} width={1960} height={270} fill="#7A5A3A" stroke={INK} strokeWidth={LW} />
				<path d="M-20,920 H1940 M-20,1010 H1940" stroke={INK} strokeWidth={5} />
				<path d="M380,790 l-30,-26 M440,780 l-10,-34 M1100,786 l20,-30" stroke={INK} strokeWidth={8} />
			</Layer>
			<At x={520} y={420}><Sym kind="sweat" s={0.6} /></At>
		</BG>
	),
	// KROG: "Krog scream."
	t04_2: () => (
		<BG>
			<KX x={960} y={1620} h={1520} talk p={D({mouth: 'open', eyes: 'wide', brow: 'worried'})} />
			<Word text="AAAAA" x={960} y={120} size={150} big color={GOLD} />
		</BG>
	),
	// "Briefing five. The retreat."
	r01_1: () => (
		<Brief title="BRIEFING 5: THE RETREAT" size={100}>
			<Sheet>
				<div style={{position: 'absolute', left: 380, top: 60}}>
					<WhiteFlag s={2.2} />
				</div>
			</Sheet>
		</Brief>
	),
	// "After about a week, the army was withdrawn."
	r01_2: () => (
		<BG>
			<T text="ABOUT 7 DAYS" y={120} size={120} />
			<At x={960} y={620}>
				<Svg w={1100} h={720} vb="0 0 1100 720">
					<rect x={10} y={40} width={1080} height={670} rx={24} fill="#FFFDF4" stroke={INK} strokeWidth={10} />
					<rect x={10} y={40} width={1080} height={130} rx={24} fill={RED} stroke={INK} strokeWidth={10} />
					<text x={550} y={136} textAnchor="middle" fontFamily={BIG} fontSize={80} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">NOV 1932</text>
					{[200, 400, 700, 900].map((x) => <path key={x} d={`M${x},10 V80`} stroke={INK} strokeWidth={16} />)}
					{Array.from({length: 14}, (_, i) => {
						const cx = 60 + (i % 7) * 140, cy = 200 + Math.floor(i / 7) * 250;
						return (
							<g key={i}>
								<rect x={cx} y={cy} width={130} height={230} rx={8} fill="none" stroke="#9C9080" strokeWidth={4} />
								<text x={cx + 16} y={cy + 46} fontFamily={HAND} fontSize={40} fill={INK}>{i + 1}</text>
								{i < 7 && <path d={`M${cx + 20},${cy + 70} L${cx + 110},${cy + 200} M${cx + 110},${cy + 70} L${cx + 20},${cy + 200}`} stroke={RED} strokeWidth={14} />}
							</g>
						);
					})}
					<g transform="translate(70 470) scale(1.05)">
						<path d="M30,200 V60" stroke={INK} strokeWidth={10} />
						<path d="M34,64 C60,54 80,76 110,64 L108,120 C80,130 60,110 34,118 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
					</g>
				</Svg>
			</At>
		</BG>
	),
	// "The newspapers laughed."
	r01_3: () => (
		<BG>
			<RX x={560} y={1070} h={780} r={{kind: 'modern', mouth: 'scream'}} over={<g><Fedora /><LaughEyes /></g>} />
			<Word text="HA HA" x={240} y={280} size={110} rot={-12} />
			<At x={1360} y={600} rot={6}><Paper w={860} head="EMUS WIN" /></At>
		</BG>
	),
	// "Parliament asked questions."
	r01_4: () => (
		<BG>
			{[300, 620, 1300, 1620].map((x, i) => (
				<RX key={x} x={x} y={990} h={380} r={{kind: 'politician', mouth: i % 2 ? 'o' : 'flat', flip: i > 1}} />
			))}
			<RX x={960} y={900} h={440} r={{kind: 'politician', mouth: 'o', arm: 'up', eyes: 'wide'}} />
			<Word text="?" x={1000} y={240} size={260} big color="#FFD23F" />
			<Layer>
				<rect x={80} y={830} width={1760} height={230} rx={10} fill="#8A5A34" stroke={INK} strokeWidth={LW} />
				<path d="M80,880 H1840" stroke={INK} strokeWidth={6} />
				{[400, 800, 1120, 1520].map((x) => <path key={x} d={`M${x},880 V1060`} stroke={INK} strokeWidth={5} />)}
			</Layer>
		</BG>
	),
	// "one politician wondered whether the emus would get medals."
	r01_5: () => (
		<BG>
			<T text="THE STORY GOES..." y={120} size={110} />
			<Base x={560} y={940}><Medal w={300} /></Base>
			<At x={1220} y={560}>
				<Bubble text="" w={720} tail="left">
					<div style={{marginTop: 20}}>
						<Emu w={175} medal eyes="wide" />
					</div>
				</Bubble>
			</At>
		</BG>
	),
	// KROG: "Medal for Krog? Krog want shiny."
	r02_1: () => (
		<BG>
			<KX x={700} y={1110} h={860} talk p={D({right: 'point', mouth: 'grin', eyes: 'wide', brow: 'raised'})} />
			<div style={{position: 'absolute', left: 1020, top: 40}}>
				<Bubble text="" w={600} think tail="left">
					<Medal w={150} />
				</Bubble>
			</div>
			<At x={420} y={360}><Sym kind="hearts" s={0.9} /></At>
		</BG>
	),
	// KROG: "Krog give shiny to bird."
	r02_2: () => (
		<BG>
			<KX x={620} y={1560} h={1400} talk p={D({right: 'point', mouth: 'grin', eyes: 'closed'})} />
			<EX x={1620} y={1080} w={440} e={{pose: 'smug'}} over={<g><path d="M80,146 L96,190 L112,146" fill="none" stroke="#B8332B" strokeWidth={10} /><circle cx={96} cy={206} r={28} fill={GOLD} stroke={INK} strokeWidth={6} /><path d={starPath(96, 207, 15)} fill="#F7D96A" stroke={INK} strokeWidth={3} /></g>} />
			<At x={1440} y={800}><Star s={0.6} /></At>
			<At x={1680} y={700}><Star s={0.45} /></At>
		</BG>
	),
	// "The farmers kept complaining,"
	r03_1: () => {
		const fist = <circle cx={40} cy={94} r={16} fill={F.skin} stroke={INK} strokeWidth={5} />;
		const sign = (t: string) => (
			<g>
				<path d="M40,104 L40,-60" stroke={INK} strokeWidth={12} />
				<path d="M40,104 L40,-60" stroke="#8A5A34" strokeWidth={5} />
				<rect x={-50} y={-150} width={180} height={96} rx={8} fill="#FFFDF4" stroke={INK} strokeWidth={6} />
				<text x={40} y={-88} textAnchor="middle" fontFamily={BIG} fontSize={38} fill={RED}>{t}</text>
				{fist}
			</g>
		);
		return (
			<BG>
				<RX x={330} y={1040} h={520} r={{kind: 'farmer', arm: 'up', mouth: 'scream', eyes: 'angry'}} over={fist} />
				<RX x={760} y={1040} h={520} r={{kind: 'farmer', arm: 'up', mouth: 'scream', eyes: 'angry'}} over={sign('EMUS OUT')} />
				<RX x={1190} y={1040} h={520} r={{kind: 'farmer', arm: 'up', mouth: 'scream', eyes: 'angry'}} over={fist} />
				<RX x={1620} y={1040} h={520} r={{kind: 'farmer', arm: 'up', mouth: 'scream', eyes: 'angry'}} over={sign('HELP!')} />
				<At x={1330} y={500}><Sym kind="steam" s={0.6} /></At>
			</BG>
		);
	},
	// "so the army came back."
	r03_2: () => (
		<BG>
			<RX x={600} y={1060} h={800} r={{kind: 'major', arm: 'up', mouth: 'flat'}} over={<path d="M30,100 L58,84" stroke={INK} strokeWidth={18} />} />
			<Base x={1340} y={1040}><LewisGun w={780} /></Base>
			<Word text="ROUND TWO" x={1360} y={230} size={120} big color={RED} />
			<At x={1360} y={430}><Arrow w={200} rot={90} /></At>
		</BG>
	),
	// "Meredith reported nine hundred eighty six kills,"
	r03_3: () => (
		<BG>
			<Layer>
				<path d="M700,860 V1000 M1220,860 V1000" stroke={INK} strokeWidth={22} />
				<rect x={410} y={180} width={1100} height={680} rx={30} fill="#2E4A3A" stroke={INK} strokeWidth={12} />
				{Array.from({length: 16}, (_, i) => <circle key={i} cx={470 + i * 65.3} cy={220} r={12} fill="#FFD23F" stroke={INK} strokeWidth={4} />)}
				<rect x={530} y={280} width={860} height={420} rx={16} fill="#1E2E26" stroke={INK} strokeWidth={8} />
				<text x={960} y={610} textAnchor="middle" fontFamily={BIG} fontSize={330} fill="#FFD23F" stroke={INK} strokeWidth={6} paintOrder="stroke">986</text>
			</Layer>
			<At x={960} y={780} rot={-3}>
				<div style={{background: '#FFFDF4', border: `6px solid ${INK}`, borderRadius: 10, padding: '4px 26px', fontFamily: HAND, fontSize: 64, color: INK}}>reported</div>
			</At>
		</BG>
	),
	// "using nine thousand eight hundred sixty rounds."
	r03_4: () => (
		<BG>
			<Base x={960} y={1010}><Crate w={1100} label="9,860" /></Base>
			<Word text="ROUNDS" x={960} y={140} size={130} big color={GOLD} />
		</BG>
	),
	// "That is about ten bullets per bird."
	r03_5: () => (
		<BG>
			<EX x={1300} y={1040} w={640} e={{eyes: 'wide'}} />
			<Layer>
				<rect x={560} y={240} width={620} height={800} rx={50} fill="#4A4A44" stroke={INK} strokeWidth={12} />
				<rect x={620} y={300} width={500} height={200} rx={16} fill="#B9C9A0" stroke={INK} strokeWidth={8} />
				<text x={1080} y={460} textAnchor="end" fontFamily={BIG} fontSize={170} fill={INK}>10</text>
				{Array.from({length: 12}, (_, i) => (
					<rect key={i} x={620 + (i % 4) * 128} y={550 + Math.floor(i / 4) * 150} width={104} height={110} rx={18} fill={i % 4 === 3 ? '#E8A030' : '#E9E1C8'} stroke={INK} strokeWidth={6} />
				))}
			</Layer>
		</BG>
	),
	// "He claimed about two thousand five hundred more died later."
	r03_6: () => {
		const note = (
			<g>
				<rect x={176} y={140} width={64} height={86} rx={6} fill="#FFFDF4" stroke={INK} strokeWidth={5} transform="rotate(-8 208 183)" />
				<path d="M186,166 H228 M186,184 H228 M186,202 H220" stroke="#9C9080" strokeWidth={4} transform="rotate(-8 208 183)" />
			</g>
		);
		return (
			<BG>
				<RX x={560} y={1060} h={800} r={{kind: 'major', arm: 'out', mouth: 'smile'}} over={note} />
				<div style={{position: 'absolute', left: 860, top: 60}}>
					<Bubble text="" w={760} think tail="left">
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1}}>
							<div style={{fontFamily: HAND, fontSize: 70, color: INK}}>claimed:</div>
							<div style={{fontFamily: BIG, fontSize: 110, color: RED, WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'}}>2,500 MORE</div>
						</div>
					</Bubble>
				</div>
			</BG>
		);
	},
	// KROG: "Ten bullet per bird? Krog bad at math."
	r04_1: () => (
		<BG>
			<Krog x={960} y={1040} h={500} talk p={D({right: 'fistUp', mouth: 'o', eyes: 'wide', brow: 'raised'})} />
			<Word text="9,860" x={520} y={300} size={100} rot={-10} />
			<Word text="÷ 986" x={1400} y={260} size={100} rot={8} />
			<Word text="= ??" x={1480} y={520} size={100} rot={-4} />
			<Word text="10?" x={460} y={560} size={110} rot={6} />
			<At x={760} y={660}><Sym kind="sweat" s={0.5} /></At>
		</BG>
	),
	// KROG: "Krog still impressed."
	r04_2: () => (
		<BG>
			<KX
				x={960}
				y={1620}
				h={1520}
				talk
				p={D({mouth: 'grin', eyes: 'wide', brow: 'raised'})}
				head={
					<g>
						<path d={starPath(330, 186, 26)} fill="#FFD23F" stroke={INK} strokeWidth={4} />
						<path d={starPath(374, 186, 26)} fill="#FFD23F" stroke={INK} strokeWidth={4} />
					</g>
				}
			/>
			<At x={330} y={330}><Sym kind="stars" s={1.1} /></At>
			<At x={1600} y={330}><Sym kind="stars" s={1.1} /></At>
		</BG>
	),
	// "Even Meredith was impressed."
	r05_1: () => (
		<BG>
			<RX x={620} y={1060} h={800} r={{kind: 'major', mouth: 'flat'}} over={<path d="M66,100 L92,102 M108,94 L134,80" stroke={INK} strokeWidth={7} />} />
			<Word text="hm." x={980} y={330} size={110} />
			<EX x={1400} y={1060} w={420} e={{pose: 'stand'}} />
		</BG>
	),
	// "a military division with the bullet carrying capacity of these birds"
	r05_2: () => (
		<BG>
			{[340, 590, 840, 1090, 1340, 1590].map((x, i) => (
				<EX key={x} x={x} y={960} w={220} e={{eyes: i === 5 ? 'half' : 'dot', pose: i === 5 ? 'smug' : 'stand'}} over={<EmuHelmet />} />
			))}
			<Layer>
				<path d="M160,965 H1760" stroke={DIRT_D} strokeWidth={6} />
			</Layer>
		</BG>
	),
	// "could face any army in the world."
	r05_3: () => (
		<BG>
			<Layer>
				<circle cx={960} cy={790} r={290} fill={SKY} stroke={INK} strokeWidth={10} />
				<path d="M760,600 C820,560 900,600 880,660 C860,720 780,740 740,700 C710,670 720,630 760,600 Z M1000,700 C1080,660 1180,700 1160,790 C1140,880 1040,900 1000,850 C960,800 960,730 1000,700 Z M800,880 C840,860 900,890 880,940 C860,980 800,970 790,930 Z" fill="#7FB069" stroke={INK} strokeWidth={6} />
				<path d="M670,790 C760,830 1160,830 1250,790" fill="none" stroke="#5EA8C8" strokeWidth={5} />
			</Layer>
			<EX x={960} y={512} w={250} e={{pose: 'stand', medal: true}} over={<EmuHelmet />} />
		</BG>
	),
	// KROG: "Bird good soldier. Bird join Krog army."
	r06_1: () => (
		<BG>
			<KX x={760} y={1480} h={1250} talk p={D({right: 'thumb', mouth: 'grin', eyes: 'normal'})} />
			<EX x={1640} y={1070} w={340} e={{pose: 'smug'}} over={<EmuHelmet />} />
		</BG>
	),
	// KROG: "Bird get hat."
	r06_2: () => (
		<BG>
			<KX x={620} y={1110} h={860} talk p={D({right: 'point', mouth: 'grin', eyes: 'normal'})} />
			<EX x={1400} y={1060} w={460} e={{pose: 'smug'}} over={<EmuSlouch />} />
			<At x={1640} y={300}><Sym kind="hearts" s={1} /></At>
		</BG>
	),
};
