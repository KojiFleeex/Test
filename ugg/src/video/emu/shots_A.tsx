import React from 'react';
// Emu War, builder group A: hook (h..), the enemy (e..), the army (a..). Every key = shot id from shots.json.
import {BG, T, Label, Arrow, Krog, Word, Rock, Roman, Bubble, Board, Sym, At, Pop, Stamp, F, HAND, BIG, INK} from '../full/common';
import type {KrogFlatProps} from '../full/common';
import {Emu, LewisGun, Wheat, Medal, WHEAT, EMU, EMU_NECK} from './props';

const LW = 8;
const RED = '#C8202A';
const GREEN = '#3E9E4A';
const WOOD = '#8A5A34';
const HATC = '#8F7A4A';
const CHALK = '#2F4A3A';
const PAPER = '#FFFDF2';

// ---------- local helpers ----------
// screen position of a KrogFlat viewBox point for a Krog placed at (x, y=feet, h)
const kp = (x: number, y: number, h: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = h / 700;
	return [x - 300 * k + (flip ? 600 - vx : vx) * k, y - 665 * k + vy * k];
};
// same, for a point in Krog's head drawing (head group is scaled 1.32 and moved down 50)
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
const Ptr: React.FC<{x1: number; y1: number; x2: number; y2: number}> = ({x1, y1, x2, y2}) => {
	const len = Math.hypot(x2 - x1, y2 - y1);
	const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
	return (
		<At x={(x1 + x2) / 2} y={(y1 + y2) / 2} rot={a}>
			<Arrow w={len} />
		</At>
	);
};
// continuity: pelt until "Do not lose the hat" (h03_4), then digger uniform + slouch hat
const DG: KrogFlatProps = {costume: 'digger', hat: 'slouch'};
const MedK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1110} h={860} p={p} talk={talk} />;
const CloseK: React.FC<{x?: number; p?: KrogFlatProps; talk?: boolean}> = ({x = 960, p, talk}) => <Krog x={x} y={1720} h={1520} p={p} talk={talk} />;

// emu height for width w (props.Emu viewBox 260x400)
const eh = (w: number) => (w * 400) / 260;
// screen point of an Emu viewBox point; emu placed bottom-centre at (x,y) with width w
const ep = (x: number, y: number, w: number, vx: number, vy: number, flip = false): [number, number] => {
	const k = w / 260;
	return [x - 130 * k + (flip ? 260 - vx : vx) * k, y - 400 * k + vy * k];
};

// one wheat stalk (horizontal, ear at the right end), length l
const Stalk: React.FC<{l?: number; rot?: number}> = ({l = 200, rot = 0}) => (
	<svg width={l} height={60} viewBox={`0 0 ${l} 60`} style={{display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)`}} strokeLinecap="round">
		<path d={`M0,30 L${l - 50},30`} stroke={INK} strokeWidth={10} />
		<path d={`M0,30 L${l - 50},30`} stroke={WHEAT} strokeWidth={5} />
		<ellipse cx={l - 30} cy={30} rx={32} ry={14} fill={WHEAT} stroke={INK} strokeWidth={5} />
		<path d={`M${l - 50},30 L${l - 10},30`} stroke="#B8913A" strokeWidth={3} />
	</svg>
);

// big emu head + neck (faces left), for close-ups. w = width of drawing
const EmuHead: React.FC<{w?: number; eyes?: 'dot' | 'half' | 'wide' | 'flat'; smug?: boolean; glasses?: boolean; chew?: boolean}> = ({w = 700, eyes = 'dot', smug, glasses, chew}) => (
	<svg width={w} height={w * 1.2} viewBox="0 0 500 600" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">
		<path d="M300,620 C300,480 280,380 260,300" fill="none" stroke={INK} strokeWidth={150} />
		<path d="M300,620 C300,480 280,380 260,300" fill="none" stroke={EMU_NECK} strokeWidth={134} />
		<path d="M230,420 l20,30 M320,470 l-16,30 M250,540 l20,24" stroke="#5C86AC" strokeWidth={8} />
		<path d="M110,220 C110,120 200,70 290,80 C390,90 430,170 420,250 C410,330 330,360 250,350 C170,342 110,300 110,220 Z" fill={EMU} stroke={INK} strokeWidth={10} />
		<path d="M200,120 l10,20 M300,100 l6,22 M360,140 l-4,22 M380,220 l-14,14" stroke="#3A2E24" strokeWidth={7} />
		{/* beak */}
		<path d="M140,230 C80,236 20,250 0,262 C30,276 90,282 150,270 Z" fill="#3A3A3A" stroke={INK} strokeWidth={8} />
		{chew && <path d="M60,264 C80,270 110,272 140,268" fill="none" stroke="#777" strokeWidth={4} />}
		{smug && <path d="M110,280 C130,300 160,300 176,282" fill="none" stroke={INK} strokeWidth={8} />}
		{/* eye */}
		{eyes === 'wide' ? (
			<g><circle cx={220} cy={190} r={40} fill="#fff" stroke={INK} strokeWidth={7} /><circle cx={212} cy={192} r={16} fill={INK} /></g>
		) : (
			<g>
				<circle cx={220} cy={194} r={34} fill="#E8A030" stroke={INK} strokeWidth={7} />
				<circle cx={212} cy={200} r={12} fill={INK} />
				{eyes === 'half' && <path d="M182,186 C200,176 240,176 258,186 L258,160 C240,150 200,150 182,160 Z" fill={EMU} stroke={INK} strokeWidth={7} />}
				{eyes === 'flat' && <path d="M180,192 L260,190 L258,156 C240,148 200,148 182,158 Z" fill={EMU} stroke={INK} strokeWidth={7} />}
			</g>
		)}
		{glasses && (
			<g>
				<circle cx={220} cy={196} r={50} fill="rgba(220,240,250,0.25)" stroke={INK} strokeWidth={8} />
				<path d="M270,190 L360,180" stroke={INK} strokeWidth={7} />
			</g>
		)}
	</svg>
);

// scoreboard on two legs, feet at the bottom of the box
const Score: React.FC<{a: string; b: string; na: string; nb: string; w?: number; legs?: number}> = ({a, b, na, nb, w = 760, legs = 200}) => {
	const bh = w * 0.62;
	return (
		<div style={{position: 'relative', width: w, height: bh + legs}}>
			<Svg w={w} h={bh + legs}>
				{legs > 0 && <path d={`M${w * 0.22},${bh - 10} V${bh + legs - 4} M${w * 0.78},${bh - 10} V${bh + legs - 4}`} stroke={INK} strokeWidth={24} />}
				{legs > 0 && <path d={`M${w * 0.22},${bh - 10} V${bh + legs - 8} M${w * 0.78},${bh - 10} V${bh + legs - 8}`} stroke={WOOD} strokeWidth={12} />}
				<rect x={6} y={6} width={w - 12} height={bh - 12} rx={18} fill={CHALK} stroke={INK} strokeWidth={LW + 2} />
				<path d={`M${w / 2},${bh * 0.12} V${bh * 0.88}`} stroke={F.bone} strokeWidth={6} />
			</Svg>
			{[
				[a, na],
				[b, nb],
			].map(([t, n], i) => (
				<div key={i} style={{position: 'absolute', left: i * (w / 2), top: bh * 0.06, width: w / 2, textAlign: 'center', color: F.bone}}>
					<div style={{fontFamily: HAND, fontSize: w * 0.1}}>{t}</div>
					<div style={{fontFamily: BIG, fontSize: w * 0.26, lineHeight: 1.05, color: i === 1 ? '#FFD23F' : F.bone}}>{n}</div>
				</div>
			))}
		</div>
	);
};

// chalkboard on an easel; children are drawn on the board area
const Chalkboard: React.FC<{w?: number; children?: React.ReactNode}> = ({w = 1200, children}) => {
	const bh = w * 0.6;
	const legs = w * 0.25;
	return (
		<div style={{position: 'relative', width: w, height: bh + legs}}>
			<Svg w={w} h={bh + legs}>
				<path d={`M${w * 0.2},${bh - 20} L${w * 0.14},${bh + legs - 4} M${w * 0.8},${bh - 20} L${w * 0.86},${bh + legs - 4}`} stroke={INK} strokeWidth={26} />
				<path d={`M${w * 0.2},${bh - 20} L${w * 0.14},${bh + legs - 8} M${w * 0.8},${bh - 20} L${w * 0.86},${bh + legs - 8}`} stroke={WOOD} strokeWidth={13} />
				<rect x={6} y={6} width={w - 12} height={bh - 12} rx={14} fill={WOOD} stroke={INK} strokeWidth={LW} />
				<rect x={30} y={30} width={w - 60} height={bh - 60} rx={8} fill={CHALK} stroke={INK} strokeWidth={6} />
			</Svg>
			<div style={{position: 'absolute', left: 30, top: 30, width: w - 60, height: bh - 60}}>{children}</div>
		</div>
	);
};

// paper sheet (optionally on a clipboard)
const Sheet: React.FC<{w: number; h: number; clip?: boolean; rot?: number; children?: React.ReactNode}> = ({w, h, clip, rot = 0, children}) => (
	<div style={{position: 'relative', width: w, height: h, transform: `rotate(${rot}deg)`}}>
		<Svg w={w} h={h}>
			{clip && <rect x={0} y={0} width={w} height={h} rx={24} fill={WOOD} stroke={INK} strokeWidth={LW} />}
			<rect x={clip ? 40 : 6} y={clip ? 70 : 6} width={clip ? w - 80 : w - 12} height={clip ? h - 110 : h - 12} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
			{clip && <rect x={w / 2 - 110} y={14} width={220} height={80} rx={14} fill="#9AA3AA" stroke={INK} strokeWidth={LW} />}
		</Svg>
		<div style={{position: 'absolute', inset: 0}}>{children}</div>
	</div>
);

const Box: React.FC<{tick?: boolean; s?: number}> = ({tick, s = 90}) => (
	<svg width={s} height={s} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible', flexShrink: 0}} strokeLinecap="round" strokeLinejoin="round">
		<rect x={6} y={6} width={88} height={88} rx={10} fill="#fff" stroke={INK} strokeWidth={8} />
		{tick && <path d="M14,52 L42,84 L112,-6" fill="none" stroke={INK} strokeWidth={26} />}
		{tick && <path d="M14,52 L42,84 L112,-6" fill="none" stroke={GREEN} strokeWidth={13} />}
	</svg>
);

// slouch hat on its own (pinned side to the right)
const SlouchHat: React.FC<{w?: number}> = ({w = 400}) => (
	<svg width={w} height={w * 0.5} viewBox="225 85 260 100" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round">
		<path d="M230,160 C240,138 300,130 352,130 C420,130 470,140 478,160 C470,176 240,178 230,160 Z" fill={HATC} stroke={INK} strokeWidth={5} />
		<path d="M282,150 C280,90 424,90 422,150 Z" fill={HATC} stroke={INK} strokeWidth={5} />
		<path d="M352,94 L352,128" stroke={INK} strokeWidth={3} />
		<path d="M284,140 C320,132 384,132 420,140" fill="none" stroke="#5A4A2A" strokeWidth={9} />
		<path d="M422,150 C440,110 470,90 478,96 C484,118 470,150 450,160 Z" fill={HATC} stroke={INK} strokeWidth={5} />
		<circle cx={452} cy={130} r={11} fill="#C9A13B" stroke={INK} strokeWidth={4} />
	</svg>
);

// rifle (vertical, muzzle up), length l
const Rifle: React.FC<{l?: number}> = ({l = 500}) => (
	<svg width={l * 0.16} height={l} viewBox="-40 -250 80 500" style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round">
		<rect x={-12} y={-250} width={24} height={240} rx={4} fill="#5A5A5A" stroke={INK} strokeWidth={8} />
		<path d="M-20,-40 L20,-40 L30,200 C30,240 -30,240 -30,200 Z" fill={WOOD} stroke={INK} strokeWidth={8} />
		<rect x={-16} y={-10} width={32} height={40} rx={4} fill="#5A5A5A" stroke={INK} strokeWidth={6} />
	</svg>
);

// music note
const Note: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={70 * s} height={100 * s} viewBox="0 0 70 100" style={{display: 'block', overflow: 'visible'}}>
		<path d="M30,80 V10 L64,4 V24 L30,30" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
		<ellipse cx={18} cy={82} rx={16} ry={12} fill={INK} />
	</svg>
);

const Tear: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={40 * s} height={56 * s} viewBox="0 0 40 56" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,2 C30,22 36,32 36,40 C36,50 28,54 20,54 C12,54 4,50 4,40 C4,32 10,22 20,2 Z" fill="#7EC8E3" stroke={INK} strokeWidth={4} />
	</svg>
);

const Dust: React.FC<{s?: number}> = ({s = 1}) => (
	<svg width={220 * s} height={110 * s} viewBox="0 0 220 110" style={{display: 'block', overflow: 'visible'}}>
		<path d="M20,100 C0,80 20,50 50,60 C60,30 100,26 116,50 C130,24 180,30 180,62 C210,60 220,96 196,104 Z" fill="#E3D6B0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
	</svg>
);

// pole with a top (balloon string anchor etc.)
const Pole: React.FC<{h: number}> = ({h}) => (
	<Svg w={30} h={h}>
		<rect x={4} y={4} width={22} height={h - 8} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
	</Svg>
);

const Balloon: React.FC<{c: string; string?: number}> = ({c, string = 220}) => (
	<svg width={110} height={140 + string} viewBox={`0 0 110 ${140 + string}`} style={{display: 'block', overflow: 'visible'}}>
		<path d={`M55,128 C45,${128 + string * 0.4} 65,${128 + string * 0.7} 55,${128 + string}`} fill="none" stroke={INK} strokeWidth={4} />
		<ellipse cx={55} cy={66} rx={50} ry={60} fill={c} stroke={INK} strokeWidth={7} />
		<path d="M46,124 L55,134 L64,124 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M30,40 C36,28 46,22 56,22" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
	</svg>
);

const Bullet: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
	<svg width={60 * s} height={150 * s} viewBox="0 0 60 150" style={{display: 'block', overflow: 'visible', transform: `rotate(${rot}deg)`}} strokeLinejoin="round">
		<path d="M10,60 C10,20 30,4 30,4 C30,4 50,20 50,60 Z" fill="#B87333" stroke={INK} strokeWidth={6} />
		<rect x={8} y={58} width={44} height={86} rx={4} fill="#E8B923" stroke={INK} strokeWidth={6} />
	</svg>
);

// a 1932 calendar page
const CalPage: React.FC<{w: number; text: string; size: number; color?: string}> = ({w, text, size, color = INK}) => {
	const h = w * 0.95;
	return (
		<div style={{position: 'relative', width: w, height: h}}>
			<Svg w={w} h={h}>
				<rect x={8} y={40} width={w - 16} height={h - 48} rx={20} fill="#fff" stroke={INK} strokeWidth={LW + 2} />
				<path d={`M8,${h * 0.26} V60 C8,48 18,40 30,40 H${w - 30} C${w - 18},40 ${w - 8},48 ${w - 8},60 V${h * 0.26} Z`} fill={RED} stroke={INK} strokeWidth={LW + 2} />
				{[0.25, 0.5, 0.75].map((r) => <path key={r} d={`M${w * r},10 V${h * 0.13}`} stroke={INK} strokeWidth={18} />)}
			</Svg>
			<div style={{position: 'absolute', left: 0, top: h * 0.26, width: w, height: h * 0.74, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: size, color, lineHeight: 1}}>{text}</div>
		</div>
	);
};

// round speed-limit sign on a post
const SpeedSign: React.FC<{d?: number; post?: number}> = ({d = 500, post = 300}) => (
	<div style={{position: 'relative', width: d, height: d + post}}>
		<Svg w={d} h={d + post}>
			<rect x={d / 2 - 18} y={d - 30} width={36} height={post + 26} fill="#9AA3AA" stroke={INK} strokeWidth={LW} />
			<circle cx={d / 2} cy={d / 2} r={d / 2 - 8} fill="#fff" stroke={INK} strokeWidth={LW} />
			<circle cx={d / 2} cy={d / 2} r={d / 2 - 40} fill="none" stroke={RED} strokeWidth={44} />
		</Svg>
		<div style={{position: 'absolute', left: 0, top: d * 0.22, width: d, textAlign: 'center', fontFamily: BIG, fontSize: d * 0.36, lineHeight: 1, color: INK}}>50</div>
		<div style={{position: 'absolute', left: 0, top: d * 0.6, width: d, textAlign: 'center', fontFamily: HAND, fontSize: d * 0.14, lineHeight: 1, color: INK}}>KM/H</div>
	</div>
);

// ---------------- shots ----------------
export const SHOTS_A: Record<string, React.FC> = {
	// "In nineteen thirty two,"
	h01_1: () => (
		<BG>
			<At x={960} y={560} rot={-3}>
				<CalPage w={900} text="1932" size={300} />
			</At>
		</BG>
	),
	// "Australia sent soldiers with machine guns to fight a war."
	h01_2: () => {
		const h = 460;
		const k = h / 300;
		const gw = 440;
		const hy = 1000 - h + 190 * k;
		return (
			<BG>
				<At x={250} y={760}><Sym kind="motion" s={1.3} /></At>
				<Base x={480} y={1000}><Roman kind="digger" h={h} run mouth="flat" /></Base>
				<Base x={840} y={1000}><Roman kind="digger" h={h} run arm="out" mouth="flat" /></Base>
				<Base x={1500} y={1000}><Roman kind="digger" h={h} run flip arm="out" mouth="flat" /></Base>
				{/* Lewis gun (legs folded = cropped) carried between soldiers 2 + 3 */}
				<div style={{position: 'absolute', left: 1170 - gw / 2, top: hy - (116 * gw) / 380, width: gw, height: (150 * gw) / 380, overflow: 'hidden'}}>
					<LewisGun w={gw} />
				</div>
			</BG>
		);
	},
	// "The enemy was birds. The birds won."
	h01_3: () => (
		<BG>
			<Base x={720} y={1010}><Score a="ARMY" b="EMUS" na="0" nb="1" w={860} legs={300} /></Base>
			<Base x={1480} y={1010}><Emu w={440} pose="smug" medal /></Base>
		</BG>
	),
	// KROG: "Birds?"
	h02_1: () => (
		<BG>
			<CloseK x={760} talk p={{right: 'shrug', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<At x={1460} y={300}><Sym kind="qq" s={2.4} /></At>
		</BG>
	),
	// KROG: "Krog eat birds. Krog win easy."
	h02_2: () => (
		<BG>
			<Krog x={720} y={1010} h={680} talk p={{right: 'club', left: 'hang', mouth: 'smirk', eyes: 'normal'}} />
			<Base x={1560} y={1005}><Emu w={80} pose="smug" /></Base>
		</BG>
	),
	// "Meet Krog."
	h03_1: () => {
		const [cx, cy] = kp(800, 1110, 860, 300, 400);
		return (
			<BG>
				<MedK x={800} p={{right: 'wave', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<At x={cx} y={cy} rot={-6}>
					<div style={{width: 300, background: '#fff', border: `7px solid ${INK}`, borderRadius: 14, overflow: 'hidden', textAlign: 'center'}}>
						<div style={{background: RED, color: '#fff', fontFamily: HAND, fontSize: 40, padding: '4px 0', borderBottom: `6px solid ${INK}`}}>HELLO</div>
						<div style={{fontFamily: BIG, fontSize: 96, color: INK, lineHeight: 1.15}}>KROG</div>
					</div>
				</At>
			</BG>
		);
	},
	// "Today he is an Australian soldier, which is a stretch,"
	h03_2: () => (
		<BG>
			<At x={960} y={545} rot={2}>
				<Sheet w={900} h={1000}>
					<div style={{position: 'absolute', left: 0, top: 50, width: 900, textAlign: 'center', fontFamily: BIG, fontSize: 80, color: INK}}>AUSTRALIAN ARMY</div>
					<Svg w={900} h={1000}>
						{[260, 340, 420, 500].map((y) => <path key={y} d={`M90,${y} H810`} stroke="#B8AE98" strokeWidth={10} />)}
						<path d="M90,800 H520" stroke={INK} strokeWidth={6} />
						{/* paw print */}
						<g transform="translate(300 720) rotate(-12)" fill="#6B4226" stroke={INK} strokeWidth={5}>
							<ellipse cx={0} cy={30} rx={70} ry={56} />
							{[[-70, -40, 22], [-26, -70, 22], [26, -70, 22], [70, -40, 22]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 1.25} />)}
						</g>
					</Svg>
					<div style={{position: 'absolute', left: 90, top: 820, fontFamily: HAND, fontSize: 56, color: INK}}>SIGN</div>
				</Sheet>
			</At>
			<Pop at={3} x={1260} y={1000} rot={-14}><Stamp text="ENLISTED" size={110} /></Pop>
		</BG>
	),
	// "because yesterday Krog was losing a staring contest with a rock."
	h03_3: () => {
		const [nx, ny] = hp(560, 1720, 1520, 420, 230);
		return (
			<BG>
				<CloseK x={560} p={{right: 'hang', left: 'hang', mouth: 'flat', eyes: 'wide', brow: 'normal'}} />
				<Base x={nx + 330} y={ny + 330}>
					<div style={{position: 'relative'}}>
						<Rock s={4.6} />
						<svg width={690} height={506} viewBox="0 0 150 110" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
							{[34, 62].map((x) => (
								<g key={x}>
									<ellipse cx={x} cy={52} rx={10} ry={12} fill="#fff" stroke={INK} strokeWidth={3} />
									<circle cx={x - 4} cy={53} r={4} fill={INK} />
								</g>
							))}
							<path d="M28,36 L44,40 M56,40 L72,36" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
						</svg>
					</div>
				</Base>
				<Base x={1540} y={340}><Score a="ROCK" b="KROG" na="1" nb="0" w={480} legs={0} /></Base>
			</BG>
		);
	},
	// "Here is the uniform. Do not lose the hat."
	h03_4: () => {
		const [hx, hy] = hp(720, 1110, 860, 455, 125);
		return (
			<BG>
				<MedK x={720} p={{...DG, right: 'point', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<Word text="DO NOT LOSE" x={1440} y={170} size={100} color={RED} />
				<Ptr x1={1330} y1={240} x2={hx + 40} y2={hy - 20} />
			</BG>
		);
	},
	// KROG: "Krog soldier now. Krog have hat."
	h04_1: () => (
		<BG>
			<Krog x={900} y={1010} h={600} talk p={{...DG, right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'normal', hold: 'rifle'}} />
		</BG>
	),
	// KROG: "Krog have big gun."
	h04_2: () => (
		<BG>
			<CloseK x={760} talk p={{...DG, right: 'fistUp', left: 'fistUp', mouth: 'grin', eyes: 'wide', hold: 'rifle'}} />
			<At x={1540} y={380}><Sym kind="hearts" s={2} /></At>
		</BG>
	),
	// "Here is the plan. We follow this war like a report from the front. Five briefings,"
	h05_1: () => (
		<BG>
			<At x={960} y={560} rot={-2}>
				<Sheet w={820} h={1000} clip>
					<div style={{position: 'absolute', left: 0, top: 140, width: 820, textAlign: 'center', fontFamily: BIG, fontSize: 110, color: INK}}>THE PLAN</div>
					<div style={{position: 'absolute', left: 110, top: 360, fontFamily: HAND, fontSize: 104, color: INK, lineHeight: 1.6}}>
						<div>1. FIND EMUS</div>
						<div>2. WIN</div>
					</div>
				</Sheet>
			</At>
		</BG>
	),
	// "then one twist the generals did not see coming."
	h05_2: () => {
		const h = 820;
		const k = h / 300;
		const x = 820;
		const top = 1080 - h;
		return (
			<BG>
				{/* emu peeking out from behind him (right side) */}
				<Base x={x + 70 * k} y={1080}><Emu w={460} flip eyes="wide" /></Base>
				<Base x={x} y={1080}><Roman kind="major" h={h} flip arm="out" mouth="flat" /></Base>
				<At x={x - 100 * k - 70} y={top + 190 * k - 60} rot={-6}>
					<div style={{width: 260, height: 300, background: '#fff', border: `8px solid ${INK}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: 240, color: RED, lineHeight: 1}}>?</div>
				</At>
			</BG>
		);
	},
	// KROG: "Krog ready."
	h06_1: () => {
		const [bx, by] = kp(860, 1110, 860, 310, 400);
		return (
			<BG>
				<At x={bx} y={by} rot={22}><Rifle l={1000} /></At>
				<MedK x={860} talk p={{...DG, right: 'fistUp', left: 'fistUp', mouth: 'open', eyes: 'normal', brow: 'angry'}} />
				<At x={560} y={170}><Sym kind="steam" s={1.2} /></At>
				<At x={1180} y={170}><Sym kind="steam" s={1.2} /></At>
			</BG>
		);
	},
	// KROG: "Krog fight bird."
	h06_2: () => (
		<BG>
			<Base x={960} y={1015}><Wheat w={700} /></Base>
			<Krog x={420} y={1010} h={500} talk p={{...DG, right: 'fistUp', left: 'hang', mouth: 'smirk', eyes: 'squint', brow: 'angry', hold: 'rifle'}} />
			<Base x={1520} y={1010}><Emu w={560} eyes="half" /></Base>
		</BG>
	),
	// "Briefing one. The enemy."
	e01_1: () => (
		<BG>
			<T text="BRIEFING ONE: THE ENEMY" y={110} size={96} />
			<At x={960} y={620}>
				<Board w={1000} h={800}>
					<div style={{transform: 'rotate(3deg)', background: PAPER, border: `8px solid ${INK}`, borderRadius: 10, padding: '30px 60px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<EmuHead w={380} eyes="half" />
						<div style={{fontFamily: BIG, fontSize: 96, color: RED, marginTop: 40}}>ENEMY</div>
					</div>
				</Board>
			</At>
		</BG>
	),
	// "about twenty thousand emus began migrating toward the coast"
	e01_2: () => {
		const rows = [
			{y: 560, w: 70, n: 22},
			{y: 680, w: 90, n: 18},
			{y: 820, w: 110, n: 15},
			{y: 980, w: 130, n: 13},
			{y: 1140, w: 150, n: 12},
		];
		return (
			<BG>
				{rows.map((r, ri) =>
					Array.from({length: r.n}, (_, i) => {
						const x = ((i + (ri % 2) * 0.5) * 1980) / r.n - 20;
						return (
							<Base key={`${ri}-${i}`} x={x} y={r.y}>
								<Emu w={r.w} flip={(i + ri) % 3 === 0} pose={(i * 7 + ri) % 5 === 0 ? 'smug' : 'stand'} />
							</Base>
						);
					}),
				)}
				<At x={960} y={200}>
					<div style={{background: '#2A2A2A', border: `10px solid ${INK}`, borderRadius: 20, padding: '6px 50px', fontFamily: BIG, fontSize: 170, color: '#FFD23F', letterSpacing: 8, lineHeight: 1.1}}>20,000</div>
				</At>
			</BG>
		);
	},
	// "On the way, they found wheat farms."
	e01_3: () => {
		const w = 380;
		const [bx, by] = ep(900, 1000, w, 10, 58);
		return (
			<BG>
				<Base x={900} y={1000}><Emu w={w} /></Base>
				<At x={bx - 60} y={by + 6} rot={-10}><Stalk l={200} rot={180} /></At>
				<Base x={960} y={1090}><Wheat w={2000} /></Base>
				<At x={1300} y={300}><Note s={1.3} /></At>
				<At x={1440} y={200} rot={12}><Note s={1} /></At>
			</BG>
		);
	},
	// "The wheat was delicious."
	e01_4: () => (
		<BG>
			<Base x={1040} y={1140}><EmuHead w={860} eyes="half" smug chew /></Base>
			<At x={590} y={595} rot={172}><Stalk l={360} /></At>
			<At x={1520} y={220}><Sym kind="hearts" s={1.6} /></At>
		</BG>
	),
	// KROG: "Twenty thousand? Krog count."
	e02_1: () => (
		<BG>
			<MedK x={760} talk p={{...DG, right: 'fistUp', left: 'scratch', mouth: 'o', eyes: 'wide', brow: 'raised'}} />
			<At x={1440} y={260} rot={4}>
				<div style={{background: '#fff', border: `9px solid ${INK}`, borderRadius: 18, padding: '0 40px', fontFamily: BIG, fontSize: 170, color: RED, lineHeight: 1.15}}>20000</div>
			</At>
		</BG>
	),
	// KROG: "Krog run out of fingers."
	e02_2: () => (
		<BG>
			<CloseK x={960} talk p={{...DG, right: 'fistUp', left: 'fistUp', mouth: 'frown', eyes: 'side', brow: 'worried'}} />
			<At x={500} y={300}><Sym kind="sweat" s={1} /></At>
			<At x={1440} y={260}><Sym kind="sweat" s={0.8} /></At>
		</BG>
	),
	// "An emu can stand almost two meters tall"
	e03_1: () => {
		const w = 440;
		const H = eh(w);
		const top = 1010 - H;
		return (
			<BG>
				{/* ruler */}
				<Base x={460} y={1010}>
					<Svg w={90} h={H}>
						<rect x={4} y={4} width={82} height={H - 8} rx={6} fill="#F2D06B" stroke={INK} strokeWidth={LW} />
						{Array.from({length: 20}, (_, i) => <path key={i} d={`M4,${4 + ((H - 8) * i) / 20} H${i % 5 === 0 ? 60 : 34}`} stroke={INK} strokeWidth={5} />)}
					</Svg>
				</Base>
				<Base x={820} y={1010}><Emu w={w} /></Base>
				<Base x={1300} y={1010}><Roman kind="farmer" h={540} mouth="o" eyes="wide" /></Base>
				<Word text="ALMOST 2 METERS" x={1320} y={150} size={96} />
				<Ptr x1={1000} y1={170} x2={520} y2={top + 10} />
			</BG>
		);
	},
	// "and sprint around fifty kilometers an hour."
	e03_2: () => (
		<BG>
			<Base x={620} y={1030}><SpeedSign d={560} post={380} /></Base>
			<Base x={1720} y={1030}><Dust s={1.4} /></Base>
			<Base x={1380} y={1030}><Emu w={380} pose="run" /></Base>
			<At x={1690} y={720}><Sym kind="motion" s={1.2} /></At>
		</BG>
	),
	// "It has the facial expression of a landlord."
	e03_3: () => (
		<BG>
			<Base x={1100} y={1140}><EmuHead w={860} eyes="flat" glasses /></Base>
			<At x={640} y={620} rot={-8}>
				<div style={{background: '#FFF3A0', border: `7px solid ${INK}`, padding: '10px 30px', fontFamily: BIG, fontSize: 84, color: RED, lineHeight: 1.05, textAlign: 'center'}}>RENT<br />DUE</div>
			</At>
		</BG>
	),
	// KROG: "Bird eat wheat. Krog angry."
	e04_1: () => {
		const w = 360;
		const ex = 1380;
		const [bx, by] = ep(ex, 1010, w, 10, 58);
		return (
			<BG>
				<Krog x={520} y={1010} h={520} talk p={{...DG, right: 'point', left: 'hang', mouth: 'open', eyes: 'squint', brow: 'angry'}} />
				<At x={460} y={330}><Sym kind="steam" s={1.1} /></At>
				<Base x={ex} y={1010}><Emu w={w} eyes="half" /></Base>
				<At x={bx - 70} y={by + 4} rot={-8}><Stalk l={200} rot={180} /></At>
			</BG>
		);
	},
	// KROG: "Krog also like wheat."
	e04_2: () => {
		const [mx, my] = hp(1180, 1110, 860, 395, 255);
		const [ex, ey] = ep(560, 1090, 420, 10, 58);
		return (
			<BG>
				<MedK x={1180} talk p={{...DG, right: 'hang', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
				<At x={mx + 100} y={my + 10} rot={-12}><Stalk l={240} /></At>
				<Base x={560} y={1090}><Emu w={420} /></Base>
				<At x={ex - 70} y={ey + 4} rot={-8}><Stalk l={200} rot={180} /></At>
			</BG>
		);
	},
	// "The farmers were in trouble."
	e05_1: () => (
		<BG>
			<Base x={960} y={1090}><Wheat w={1960} eaten /></Base>
			{[540, 960, 1380].map((x, i) => (
				<Base key={x} x={x} y={1050}><Roman kind="farmer" h={560} arm="up" mouth={i === 1 ? 'scream' : 'o'} eyes="wide" flip={i === 2} /></Base>
			))}
		</BG>
	),
	// "Many were First World War veterans turned soldier settlers."
	e05_2: () => {
		const h = 1500;
		const s = h / 300;
		const x = 960;
		const top = -110;
		return (
			<BG>
				<Base x={x} y={top + h}><Roman kind="farmer" h={h} mouth="flat" /></Base>
				{[-1.5, -0.5, 0.5, 1.5].map((i) => (
					<At key={i} x={x + i * 95} y={top + 230 * s} anchor="bottom"><Medal w={82} /></At>
				))}
			</BG>
		);
	},
	// "Then the Depression crushed wheat prices."
	e05_3: () => (
		<BG>
			<At x={960} y={790}>
				<div style={{position: 'relative', width: 900, height: 540}}>
					<Svg w={900} h={540}>
						<rect x={8} y={8} width={884} height={524} rx={20} fill={PAPER} stroke={INK} strokeWidth={LW + 2} />
						<path d="M100,90 V440 H810" fill="none" stroke={INK} strokeWidth={8} />
						<path d="M140,130 L300,190 L390,160 L510,290 L600,260 L740,400" fill="none" stroke={INK} strokeWidth={30} />
						<path d="M140,130 L300,190 L390,160 L510,290 L600,260 L740,400" fill="none" stroke={RED} strokeWidth={16} />
						<path d="M690,402 L770,430 L752,350 Z" fill={RED} stroke={INK} strokeWidth={7} />
					</Svg>
					<div style={{position: 'absolute', left: 0, top: 452, width: 900, textAlign: 'center', fontFamily: HAND, fontSize: 64, color: INK}}>WHEAT PRICE</div>
				</div>
			</At>
			<Base x={980} y={538}><Rock s={4.6} /></Base>
			<Word text="DEPRESSION" x={990} y={370} size={92} big color={F.bone} />
		</BG>
	),
	// "They survived the trenches, and now they were losing to a bird."
	e05_4: () => {
		const h = 760;
		const k = h / 300;
		return (
			<BG>
				<Base x={640} y={1060}><Roman kind="farmer" h={h} mouth="x" /></Base>
				<At x={640 - 20 * k} y={1060 - h + 130 * k}><Tear s={1.2} /></At>
				<Base x={1320} y={1060}><Emu w={480} pose="smug" /></Base>
				<At x={1180} y={200}><Sym kind="dots" s={1} /></At>
			</BG>
		);
	},
	// "They asked the government for machine guns."
	e05_5: () => (
		<BG>
			<At x={960} y={540} rot={2}>
				<Sheet w={1100} h={900}>
					<div style={{position: 'absolute', left: 0, top: 60, width: 1100, textAlign: 'center', fontFamily: HAND, fontSize: 110, color: INK}}>PLEASE SEND GUNS</div>
					<svg width={1100} height={900} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} strokeLinecap="round" strokeLinejoin="round">
						{/* crayon machine gun */}
						<g fill="none" strokeWidth={22}>
							<path d="M230,470 C400,462 640,476 820,466" stroke="#3B6FB6" />
							<path d="M240,530 C420,540 640,526 810,534" stroke="#3B6FB6" />
							<path d="M230,470 C222,500 236,520 240,530 M820,466 C828,496 812,520 810,534" stroke="#3B6FB6" />
							<path d="M820,500 L930,496" stroke="#3B6FB6" />
							<path d="M240,500 L150,560 L170,600 L250,540" stroke="#A0522D" />
							<ellipse cx={520} cy={438} rx={110} ry={34} stroke="#2E8B57" />
							<path d="M480,540 L380,760 M520,540 L530,770 M560,540 L670,760" stroke="#C8202A" />
						</g>
					</svg>
				</Sheet>
			</At>
		</BG>
	),
	// KROG: "Farmer sad. Krog hug farmer."
	e06_1: () => {
		const h = 760;
		const k = h / 300;
		const fx = 1220;
		const top = 1080 - h;
		return (
			<BG>
				<Base x={fx} y={1080}><Roman kind="farmer" h={h} flip mouth="scream" /></Base>
				{[[-30, 0], [30, 30]].map(([dx, dy], i) => (
					<At key={i} x={fx + dx * k - 0} y={top + 135 * k + dy + 20}><Tear s={1.1} /></At>
				))}
				<MedK x={800} talk p={{...DG, right: 'hang', left: 'hang', mouth: 'frown', eyes: 'closed', brow: 'worried'}} />
			</BG>
		);
	},
	// KROG: "Farmer say go away, Krog."
	e06_2: () => (
		<BG>
			<At x={170} y={930}><Sym kind="motion" s={1.2} /></At>
			<Base x={300} y={1010}><Dust s={1} /></Base>
			<Krog x={600} y={1010} h={560} talk p={{...DG, right: 'shrug', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'raised', lean: -12}} />
			<Base x={1260} y={1010}><Roman kind="farmer" h={600} flip arm="out" mouth="flat" eyes="angry" /></Base>
		</BG>
	),
	// "Briefing two. The army."
	a01_1: () => (
		<BG>
			<T text="BRIEFING TWO: THE ARMY" y={110} size={96} />
			<At x={960} y={620}>
				<Board w={1000} h={800}>
					<div style={{transform: 'rotate(-3deg)', background: PAPER, border: `8px solid ${INK}`, borderRadius: 10, padding: '50px 60px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<SlouchHat w={480} />
						<div style={{fontFamily: BIG, fontSize: 110, color: RED, marginTop: 10}}>ARMY</div>
					</div>
				</Board>
			</At>
		</BG>
	),
	// "The government agreed, and sent Major Meredith,"
	a01_2: () => (
		<BG>
			<Base x={760} y={1080}><Roman kind="major" h={880} arm="up" mouth="flat" /></Base>
			<Word text="MAJOR MEREDITH" x={1440} y={300} size={100} />
			<Ptr x1={1300} y1={380} x2={1000} y2={640} />
		</BG>
	),
	// "two soldiers, two Lewis guns,"
	a01_3: () => (
		<BG>
			<T text="2 SOLDIERS / 2 GUNS" y={130} size={104} />
			{[400, 1100].map((x) => (
				<React.Fragment key={x}>
					<Base x={x} y={990}><Roman kind="digger" h={500} mouth="flat" /></Base>
					<Base x={x + 360} y={990}><LewisGun w={400} /></Base>
				</React.Fragment>
			))}
		</BG>
	),
	// "and about ten thousand rounds of ammunition."
	a01_4: () => (
		<BG>
			<At x={960} y={560}>
				<div style={{position: 'relative', width: 1200, height: 800}}>
					<svg width={1200} height={800} viewBox="0 0 300 200" style={{position: 'absolute', overflow: 'visible'}} strokeLinejoin="round">
						<rect x={10} y={40} width={280} height={150} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
						<path d="M10,62 L290,62 M10,168 L290,168" stroke={INK} strokeWidth={2.5} />
						{[60, 100, 140, 180, 220].map((x) => <path key={x} d={`M${x},40 L${x},12 C${x},2 ${x + 14},2 ${x + 14},12 L${x + 14},40`} fill="#C9A13B" stroke={INK} strokeWidth={3} />)}
						<rect x={40} y={72} width={220} height={88} fill="#F3EBD3" stroke={INK} strokeWidth={3} />
					</svg>
					<div style={{position: 'absolute', left: 160, top: 300, width: 880, textAlign: 'center', fontFamily: BIG, fontSize: 150, lineHeight: 1, color: INK}}>10,000</div>
					<div style={{position: 'absolute', left: 160, top: 460, width: 880, textAlign: 'center', fontFamily: HAND, fontSize: 96, lineHeight: 1, color: INK}}>ROUNDS</div>
				</div>
			</At>
		</BG>
	),
	// KROG: "Krog third soldier."
	a02_1: () => (
		<BG>
			<Base x={420} y={1065}><Roman kind="digger" h={1000} mouth="flat" /></Base>
			<Base x={830} y={1065}><Roman kind="digger" h={1000} mouth="flat" /></Base>
			<Krog x={1320} y={1060} h={620} talk p={{...DG, right: 'fistUp', left: 'hang', mouth: 'grin', eyes: 'normal', hold: 'rifle'}} />
		</BG>
	),
	// KROG: "Krog hold ammo. Krog eat ammo."
	a02_2: () => {
		const [mx, my] = hp(620, 1720, 1520, 370, 255);
		return (
			<BG>
				<CloseK x={620} talk p={{...DG, right: 'hang', left: 'hang', mouth: 'o', eyes: 'wide', brow: 'worried'}} />
				<At x={mx + 60} y={my + 20} rot={75}><Bullet s={1.4} /></At>
				<Base x={1560} y={1090}><Roman kind="digger" h={760} flip arm="out" mouth="scream" eyes="wide" /></Base>
				<At x={1640} y={170}><Sym kind="qq" s={0.9} /></At>
			</BG>
		);
	},
	// "The plan was simple."
	a03_1: () => (
		<BG>
			<Base x={960} y={1040}>
				<Chalkboard w={1100}>
					<div style={{position: 'absolute', left: 0, top: 18, width: 1040, textAlign: 'center', fontFamily: HAND, fontSize: 110, color: '#F4F1E6'}}>THE PLAN</div>
					<svg width={1040} height={604} viewBox="0 0 1240 720" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} fill="none" stroke="#F4F1E6" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
						{/* stick soldier */}
						<circle cx={260} cy={330} r={46} />
						<path d="M206,300 L314,300 M226,290 C230,260 290,260 294,290" />
						<path d="M260,376 V520 M260,520 L210,620 M260,520 L310,620 M260,420 L190,480 M260,420 L340,400" />
						{/* arrow */}
						<path d="M420,450 C560,400 680,500 820,440 M780,400 L830,440 L780,480" />
						{/* chalk emu */}
						<path d="M920,560 C900,480 960,440 1020,450 C1080,460 1100,520 1080,560 C1060,600 940,600 920,560 Z" />
						<path d="M940,470 C930,420 930,380 940,340" />
						<circle cx={944} cy={326} r={20} />
						<path d="M926,326 L890,332" />
						<path d="M980,590 V650 M1030,590 V650" />
					</svg>
				</Chalkboard>
			</Base>
		</BG>
	),
	// "Find emus. Shoot emus."
	a03_2: () => (
		<BG>
			<At x={960} y={560} rot={-2}>
				<Sheet w={1000} h={1000} clip>
					<div style={{position: 'absolute', left: 130, top: 200, display: 'flex', flexDirection: 'column', gap: 70, fontFamily: HAND, fontSize: 104, color: INK}}>
						{[
							['FIND EMUS', true],
							['SHOOT EMUS', false],
							['GO HOME', false],
						].map(([t, tick]) => (
							<div key={t as string} style={{display: 'flex', alignItems: 'center', gap: 50}}>
								<Box tick={tick as boolean} s={110} />
								{t as string}
							</div>
						))}
					</div>
				</Sheet>
			</At>
		</BG>
	),
	// "Go home as heroes. Military planners call this a strategy."
	a03_3: () => (
		<BG>
			<Base x={420} y={1060}><Pole h={760} /></Base>
			<Base x={1500} y={1060}><Pole h={760} /></Base>
			<At x={960} y={400}>
				<div style={{position: 'relative', width: 1180, height: 220}}>
					<Svg w={1180} h={220}>
						<path d="M10,20 L1170,20 L1150,110 L1170,200 L10,200 L30,110 Z" fill={RED} stroke={INK} strokeWidth={LW} />
					</Svg>
					<div style={{position: 'absolute', left: 0, top: 18, width: 1180, textAlign: 'center', fontFamily: BIG, fontSize: 150, color: '#fff', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.2}}>HEROES</div>
				</div>
			</At>
			<Base x={380} y={310}><Balloon c="#E0457B" string={40} /></Base>
			<Base x={480} y={290}><Balloon c="#FFD23F" string={20} /></Base>
			<Base x={1460} y={300}><Balloon c="#7EC8E3" string={30} /></Base>
			<Base x={1560} y={310}><Balloon c={GREEN} string={40} /></Base>
			<Base x={760} y={1060}><Roman kind="digger" h={640} arm="up" mouth="smile" /></Base>
			<Base x={1180} y={1060}><Roman kind="digger" h={640} arm="up" mouth="smile" flip /></Base>
		</BG>
	),
	// "Emus call it Tuesday."
	a03_4: () => (
		<BG>
			<Base x={1180} y={1140}><EmuHead w={820} eyes="flat" /></Base>
			<At x={620} y={760} rot={-6}>
				<div style={{position: 'relative'}}>
					<CalPage w={500} text="TUESDAY" size={92} />
				</div>
			</At>
		</BG>
	),
	// KROG: "Plan good. Krog like plan."
	a04_1: () => (
		<BG>
			<Base x={1340} y={960}>
				<Chalkboard w={900}>
					<div style={{position: 'absolute', left: 0, top: 14, width: 840, textAlign: 'center', fontFamily: HAND, fontSize: 80, color: '#F4F1E6'}}>THE PLAN</div>
					<svg width={840} height={480} viewBox="0 0 1240 720" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} fill="none" stroke="#F4F1E6" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round">
						<circle cx={260} cy={330} r={46} />
						<path d="M206,300 L314,300 M226,290 C230,260 290,260 294,290" />
						<path d="M260,376 V520 M260,520 L210,620 M260,520 L310,620 M260,420 L190,480 M260,420 L340,400" />
						<path d="M420,450 C560,400 680,500 820,440 M780,400 L830,440 L780,480" />
						<path d="M920,560 C900,480 960,440 1020,450 C1080,460 1100,520 1080,560 C1060,600 940,600 920,560 Z" />
						<path d="M940,470 C930,420 930,380 940,340" />
						<circle cx={944} cy={326} r={20} />
						<path d="M926,326 L890,332" />
						<path d="M980,590 V650 M1030,590 V650" />
					</svg>
				</Chalkboard>
			</Base>
			<MedK x={640} talk p={{...DG, right: 'thumb', left: 'hang', mouth: 'grin', eyes: 'normal'}} />
		</BG>
	),
	// KROG: "What bird think?"
	a04_2: () => (
		<BG>
			<Krog x={560} y={1010} h={540} talk p={{...DG, right: 'hang', left: 'scratch', mouth: 'o', eyes: 'side', brow: 'raised'}} />
			<Base x={1380} y={1010}><Emu w={380} pose="smug" /></Base>
			<At x={1520} y={260}>
				<Bubble text="" w={420} think tail="left">
					<Stalk l={260} rot={-20} />
				</Bubble>
			</At>
		</BG>
	),
};
