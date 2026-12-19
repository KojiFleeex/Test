import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {KrogFlat, KrogFlatProps, F} from '../KrogFlat';
import {HAND, BIG} from '../fonts';

export const INK = F.ink;
export const LW = 8;

// ---------- motion helpers (limited animation: stepped, poppy) ----------
export const usePop = (start = 0, damping = 11) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: f - start, fps, config: {damping: Math.max(damping, 14), stiffness: 420, mass: 0.4}});
};
// stepped jitter like hand-drawn boil, 8 updates/sec
export const boil = (f: number, amp = 1.2, seed = 0) => Math.sin(Math.floor(f / 4) * 2.3 + seed) * amp;

export const Pop: React.FC<{at?: number; x: number; y: number; children: React.ReactNode; rot?: number; wiggle?: number; origin?: string}> = ({at = 0, x, y, children, rot = 0, wiggle = 0, origin = '50% 100%'}) => {
	const f = useCurrentFrame();
	const s = usePop(at);
	if (f < at) return null;
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-100%) scale(${s}) rotate(${rot}deg)`, transformOrigin: origin}}>
			{children}
		</div>
	);
};

// ---------- Krog placed by feet ----------
export const Krog: React.FC<{x: number; y: number; h: number; talk?: boolean; at?: number; p?: KrogFlatProps; alt?: {at: number; p: KrogFlatProps}}> = ({x, y, h, talk, at = 0, p: p0 = {}, alt}) => {
	const f = useCurrentFrame();
	const swapped = alt && f >= alt.at;
	const p = swapped ? {...p0, ...alt!.p} : p0;
	const s = 1;
	const w = (h * 600) / 700;
	const blink = f % 96 >= 70 && f % 96 < 74 ? 1 : 0; // never at shot start (frame 0 of every Sequence)
	const mouth = talk && Math.floor(f / 4) % 2 === 0 ? 'open' : p.mouth;
	if (f < at) return null;
	return (
		<div style={{position: 'absolute', left: x - w / 2, top: y - (h * 665) / 700, width: w, height: h, transform: `scale(${s})`, transformOrigin: '50% 95%'}}>
			<KrogFlat {...p} mouth={mouth} blink={blink} />
		</div>
	);
};

// ---------- handwritten keyword text ----------
export const Word: React.FC<{text: string; x?: number; y: number; at?: number; size?: number; color?: string; rot?: number; big?: boolean}> = ({text, x = 960, y, at = 0, size = 96, color = INK, rot = 0, big}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%,-50%) rotate(${rot}deg)`,
				fontFamily: big ? BIG : HAND,
				fontSize: size,
				color,
				whiteSpace: 'pre',
				textAlign: 'center',
				lineHeight: 1,
				...(big ? {WebkitTextStroke: `${size / 14}px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 2} : {}),
			}}
		>
			{text}
		</div>
	);
};

export const Ground: React.FC<{y?: number}> = ({y = 1000}) => (
	null
);

// ---------- props (all drawn in their own little svg, origin = bottom centre) ----------
const S: React.FC<{w: number; h: number; vb?: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb ?? `0 0 ${w} ${h}`} style={{overflow: 'visible', display: 'block'}} strokeLinejoin="round" strokeLinecap="round">
		{children}
	</svg>
);

export const Column: React.FC<{h?: number; broken?: boolean}> = ({h = 420, broken}) => (
	<S w={130} h={h}>
		<rect x={5} y={h - 30} width={120} height={26} rx={4} fill={F.bone} stroke={INK} strokeWidth={LW} />
		<rect x={22} y={broken ? 90 : 50} width={86} height={h - (broken ? 120 : 80)} fill={F.bone} stroke={INK} strokeWidth={LW} />
		{[45, 65, 85].map((x) => (
			<line key={x} x1={x} y1={(broken ? 100 : 62)} x2={x} y2={h - 40} stroke={INK} strokeWidth={4} />
		))}
		{broken ? (
			<path d="M22,90 L45,70 L60,95 L80,62 L108,88" fill="none" stroke={INK} strokeWidth={LW} />
		) : (
			<>
				<rect x={5} y={26} width={120} height={28} rx={4} fill={F.bone} stroke={INK} strokeWidth={LW} />
				<path d="M8,26 C8,0 40,6 40,22 M122,26 C122,0 90,6 90,22" fill={F.bone} stroke={INK} strokeWidth={LW} />
			</>
		)}
	</S>
);

export const Fire: React.FC<{s?: number}> = ({s = 1}) => {
	const f = useCurrentFrame();
	const k = Math.floor(f / 3) % 3;
	const d = [
		'M60,150 C10,150 5,100 30,70 C30,95 45,100 48,85 C40,55 60,30 62,5 C80,40 110,60 100,100 C112,95 115,80 112,70 C130,100 120,150 60,150 Z',
		'M60,150 C8,150 10,95 35,65 C33,92 47,96 50,80 C46,50 70,30 58,2 C88,38 112,62 98,102 C114,92 118,78 110,66 C134,104 118,150 60,150 Z',
		'M60,150 C12,150 0,104 28,74 C34,98 44,96 46,84 C36,52 64,34 66,8 C78,44 108,56 104,96 C110,94 116,84 116,72 C126,104 122,150 60,150 Z',
	][k];
	return (
		<S w={120 * s} h={150 * s} vb="0 0 120 150">
			<path d={d} fill="#F28C28" stroke={INK} strokeWidth={6} />
			<path d="M60,148 C35,148 32,120 45,105 C48,118 55,118 56,108 C56,95 66,88 68,80 C78,100 90,112 82,130 C80,145 70,148 60,148 Z" fill="#FFD23F" />
		</S>
	);
};

export const Rock: React.FC<{s?: number; label?: string}> = ({s = 1, label}) => (
	<S w={150 * s} h={110 * s} vb="0 0 150 110">
		<path d="M15,100 C0,70 20,30 55,18 C90,5 135,25 142,60 C150,95 120,104 80,104 C50,106 25,106 15,100 Z" fill={F.rock} stroke={INK} strokeWidth={7} />
		<path d="M40,45 l20,-8 M100,40 l15,10" stroke="#7E7A73" strokeWidth={6} />
		{label && (
			<text x={75} y={80} textAnchor="middle" fontFamily={BIG} fontSize={44} fill={F.bone} stroke={INK} strokeWidth={3} paintOrder="stroke">
				{label}
			</text>
		)}
	</S>
);

// generic Roman: bean body, round head. kind changes outfit.
export type RomanKind = 'senator' | 'emperor' | 'guard' | 'general' | 'general2' | 'historian' | 'soldier' | 'barbarian' | 'byzantine' | 'viking' | 'vikingWoman' | 'monk' | 'traveller' | 'modern' | 'spartan' | 'spartanBoy' | 'elder' | 'archaeologist' | 'athenian' | 'king' | 'digger' | 'major' | 'farmer' | 'politician' | 'birder' | 'cleopatra' | 'egyptian' | 'professor' | 'aztec' | 'townswoman' | 'townsman' | 'physician' | 'councillor' | 'musician' | 'priest';
export const Roman: React.FC<{kind?: RomanKind; h?: number; mouth?: 'o' | 'scream' | 'flat' | 'smile' | 'x'; eyes?: 'dot' | 'x' | 'wide' | 'angry'; flip?: boolean; arm?: 'up' | 'down' | 'out' | 'stab'; run?: boolean}> = ({kind = 'senator', h = 300, mouth = 'flat', eyes = 'dot', flip, arm = 'down', run}) => {
	const toga = kind === 'townswoman' ? '#5E7FA8' : kind === 'townsman' ? '#8A6A44' : kind === 'physician' ? '#2A2A33' : kind === 'councillor' ? '#A8302A' : kind === 'musician' ? '#4E8A55' : kind === 'priest' ? '#F3EBD3' : kind === 'cleopatra' || kind === 'egyptian' ? '#F3EBD3' : kind === 'professor' ? '#2A2A33' : kind === 'aztec' ? '#2E9C8E' : kind === 'digger' || kind === 'major' ? '#A8925E' : kind === 'farmer' ? '#4E78A8' : kind === 'politician' ? '#3A3F4A' : kind === 'birder' ? '#6E8A4A' : kind === 'spartan' || kind === 'spartanBoy' ? '#B8332B' : kind === 'elder' ? '#E9E1C8' : kind === 'archaeologist' ? '#C2A878' : kind === 'athenian' ? '#7FA7C9' : kind === 'king' ? '#7B3FA0' : kind === 'viking' ? '#3F6E8C' : kind === 'vikingWoman' ? '#4E8A55' : kind === 'monk' ? '#6B4A2E' : kind === 'traveller' ? '#F3EBD3' : kind === 'modern' ? '#9AA3AA' : kind === 'barbarian' ? '#8B5A2B' : kind === 'byzantine' ? '#E8B923' : kind === 'emperor' ? '#7B3FA0' : kind === 'guard' || kind === 'soldier' ? '#C8202A' : kind === 'general' ? '#C8202A' : kind === 'general2' ? '#2D6CC0' : F.bone;
	const s = h / 300;
	const ex = (x: number) => {
		if (eyes === 'x') return <path d={`M${x - 9},104 l18,18 M${x + 9},104 l-18,18`} stroke={INK} strokeWidth={6} />;
		if (eyes === 'wide') return <><circle cx={x} cy={112} r={13} fill="white" stroke={INK} strokeWidth={5} /><circle cx={x} cy={112} r={5} fill={INK} /></>;
		return <circle cx={x} cy={114} r={7} fill={INK} />;
	};
	const mth = {
		o: <ellipse cx={100} cy={150} rx={10} ry={13} fill={F.mouth} stroke={INK} strokeWidth={5} />,
		scream: <path d="M78,140 Q100,185 122,140 Z" fill={F.mouth} stroke={INK} strokeWidth={5} />,
		flat: <path d="M86,150 L114,150" stroke={INK} strokeWidth={6} />,
		smile: <path d="M84,146 Q100,162 116,146" fill="none" stroke={INK} strokeWidth={6} />,
		x: <path d="M86,152 Q100,144 114,152" fill="none" stroke={INK} strokeWidth={6} />,
	}[mouth];
	const armPath = {
		down: 'M58,200 C40,230 40,250 46,268',
		up: 'M58,195 C35,160 30,130 40,100',
		out: 'M142,200 C170,200 190,195 205,190',
		stab: 'M142,200 C165,185 180,170 190,150',
	}[arm];
	return (
		<S w={200 * s} h={300 * s} vb="0 0 200 300">
			<g transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
				{/* legs */}
				{run ? (
					<g>
						<path d="M85,258 L50,280 L30,272 M118,258 L150,290" stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" />
						<ellipse cx={26} cy={270} rx={16} ry={7} fill="#8B5A2B" stroke={INK} strokeWidth={5} transform="rotate(-30 26 270)" />
						<ellipse cx={160} cy={292} rx={16} ry={7} fill="#8B5A2B" stroke={INK} strokeWidth={5} />
					</g>
				) : (
					<g>
						<path d="M80,260 L78,292 M120,260 L122,292" stroke={INK} strokeWidth={10} />
						<ellipse cx={72} cy={292} rx={16} ry={7} fill="#8B5A2B" stroke={INK} strokeWidth={5} />
						<ellipse cx={128} cy={292} rx={16} ry={7} fill="#8B5A2B" stroke={INK} strokeWidth={5} />
					</g>
				)}
				{/* body */}
				<path d="M60,180 C50,230 50,268 100,270 C150,268 150,230 140,180 C130,165 70,165 60,180 Z" fill={toga} stroke={INK} strokeWidth={LW} />
				{(kind === 'senator' || kind === 'emperor' || kind === 'historian') && <path d="M66,182 C95,210 120,240 136,262" fill="none" stroke={kind === 'senator' ? '#C8202A' : F.ink} strokeWidth={kind === 'senator' ? 10 : 4} />}
				{(kind === 'guard' || kind === 'soldier' || kind === 'general' || kind === 'general2') && <rect x={66} y={186} width={68} height={50} rx={10} fill="#C9A13B" stroke={INK} strokeWidth={5} />}
				{/* arm */}
				<path d={armPath} fill="none" stroke={INK} strokeWidth={22} />
				<path d={armPath} fill="none" stroke={F.skin} strokeWidth={10} />
				{arm === 'stab' && <path d="M186,152 L206,96 L196,94 Z" fill="#C9C9C9" stroke={INK} strokeWidth={5} />}
				{/* head */}
				<circle cx={100} cy={120} r={58} fill={F.skin} stroke={INK} strokeWidth={LW} />
				{ex(80)}
				{ex(120)}
				{eyes === 'angry' && <path d="M68,96 L92,106 M132,96 L108,106" stroke={INK} strokeWidth={7} />}
				<path d="M100,118 C92,132 98,140 108,136" fill="none" stroke={INK} strokeWidth={5} />
				{mth}
				{(kind === 'emperor' || kind === 'general' || kind === 'general2' || kind === 'byzantine') && (
					<g>
						{[-1, 1].map((d) => (
							<path key={d} d={`M${100 + d * 6},66 C${100 + d * 40},62 ${100 + d * 58},78 ${100 + d * 60},100`} fill="none" stroke="#3E8E3E" strokeWidth={14} strokeDasharray="14 6" />
						))}
					</g>
				)}
				{(kind === 'guard' || kind === 'soldier' || kind === 'general' || kind === 'general2') && (
					<g>
						<path d="M44,112 C44,50 156,50 156,112 Z" fill="#C9A13B" stroke={INK} strokeWidth={LW} />
						<path d="M60,62 C70,20 130,20 140,62" fill={kind === 'general2' ? '#2D6CC0' : '#C8202A'} stroke={INK} strokeWidth={6} />
					</g>
				)}
				{kind === 'viking' && (
					<g>
						<rect x={60} y={226} width={80} height={12} rx={4} fill="#6B4226" stroke={INK} strokeWidth={4} />
						<path d="M64,160 C62,208 138,208 136,160 C126,178 74,178 64,160 Z" fill="#E8C35A" stroke={INK} strokeWidth={5} />
						<path d="M46,104 C40,40 160,40 154,104 Z" fill="#9AA3AA" stroke={INK} strokeWidth={6} />
						<path d="M94,96 L106,96 L104,132 L96,132 Z" fill="#9AA3AA" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{kind === 'vikingWoman' && (
					<g>
						<path d="M48,120 C40,50 160,50 152,120 C146,90 54,90 48,120 Z" fill="#E8C35A" stroke={INK} strokeWidth={6} />
						<path d="M50,110 C36,150 40,200 52,230 M150,110 C164,150 160,200 148,230" fill="none" stroke={INK} strokeWidth={22} />
						<path d="M50,110 C36,150 40,200 52,230 M150,110 C164,150 160,200 148,230" fill="none" stroke="#E8C35A" strokeWidth={12} strokeDasharray="12 5" />
						<circle cx={70} cy={196} r={9} fill="#C8A23A" stroke={INK} strokeWidth={4} />
						<circle cx={130} cy={196} r={9} fill="#C8A23A" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{kind === 'monk' && (
					<g>
						<path d="M46,112 C46,76 70,60 100,60 C130,60 154,76 154,112" fill="none" stroke="#6B4A2E" strokeWidth={18} /><ellipse cx={100} cy={64} rx={30} ry={9} fill={F.skin} stroke={INK} strokeWidth={4} />
						<rect x={64} y={226} width={72} height={8} rx={4} fill={F.bone} stroke={INK} strokeWidth={3} />
					</g>
				)}
				{kind === 'traveller' && (
					<g>
						<path d="M42,96 C36,40 164,40 158,96 C140,84 60,84 42,96 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
						<path d="M60,70 C90,58 120,58 150,74" fill="none" stroke={INK} strokeWidth={4} />
						<path d="M68,166 C74,214 126,214 132,166 C118,180 82,180 68,166 Z" fill="#3A2A1E" stroke={INK} strokeWidth={5} />
					</g>
				)}
				{(kind === 'spartan' || kind === 'spartanBoy') && <circle cx={72} cy={190} r={9} fill="#C9A13B" stroke={INK} strokeWidth={4} />}
				{kind === 'spartan' && (
					<g>
						<path d="M60,72 C70,26 130,26 140,72 C124,56 76,56 60,72 Z" fill="#C8202A" stroke={INK} strokeWidth={5} />
						<path d="M42,120 C36,46 164,46 158,120 L158,164 L142,164 L142,100 C124,90 76,90 58,100 L58,164 L42,164 Z" fill="#C9A13B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M95,94 L105,94 L104,128 L96,128 Z" fill="#C9A13B" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{kind === 'spartanBoy' && <path d="M52,96 C58,62 142,62 148,96" fill="none" stroke="#9C8A78" strokeWidth={4} strokeDasharray="2 7" strokeLinecap="round" />}
				{kind === 'elder' && (
					<g>
						<path d="M46,110 C40,86 52,72 60,80 M154,110 C160,86 148,72 140,80" fill="none" stroke="#EEEEEE" strokeWidth={14} strokeLinecap="round" />
						<path d="M66,160 C70,224 130,224 134,160 C120,176 80,176 66,160 Z" fill="#F2F2F2" stroke={INK} strokeWidth={5} />
						<path d="M70,100 L90,104 M130,100 L110,104" stroke="#BBBBBB" strokeWidth={8} strokeLinecap="round" />
					</g>
				)}
				{kind === 'archaeologist' && (
					<g>
						<ellipse cx={100} cy={72} rx={86} ry={14} fill="#B89A62" stroke={INK} strokeWidth={5} />
						<path d="M54,72 C56,26 144,26 146,72 Z" fill="#B89A62" stroke={INK} strokeWidth={6} />
						<path d="M56,62 L144,62" stroke="#6B4226" strokeWidth={8} />
					</g>
				)}
				{kind === 'athenian' && <path d="M46,100 C40,44 160,44 154,100 C140,80 60,80 46,100 Z" fill="#3A2A1E" stroke={INK} strokeWidth={6} />}
				{kind === 'athenian' && <path d="M68,160 C72,206 128,206 132,160 C118,176 82,176 68,160 Z" fill="#3A2A1E" stroke={INK} strokeWidth={5} />}
				{kind === 'king' && <path d="M58,72 L54,28 L78,52 L92,18 L100,48 L108,18 L122,52 L146,28 L142,72 Z" fill="#E8B923" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
				{kind === 'king' && <path d="M66,160 C70,216 130,216 134,160 C120,176 80,176 66,160 Z" fill="#3A2A1E" stroke={INK} strokeWidth={5} />}
				{(kind === 'digger' || kind === 'major') && (
					<g>
						<path d="M8,74 C20,58 180,58 192,74 C180,86 20,88 8,74 Z" fill="#8F7A4A" stroke={INK} strokeWidth={5} />
						<path d="M50,70 C50,24 150,24 150,70 Z" fill="#8F7A4A" stroke={INK} strokeWidth={6} />
						<path d="M52,62 C80,56 120,56 148,62" stroke="#5A4A2A" strokeWidth={8} fill="none" />
						<path d="M150,70 C164,44 184,30 190,34 C192,52 180,70 166,76 Z" fill="#8F7A4A" stroke={INK} strokeWidth={5} />
						<rect x={60} y={226} width={80} height={12} rx={4} fill="#6B4226" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{kind === 'major' && <path d="M78,138 C88,128 98,134 100,138 C102,134 112,128 122,138 C112,146 104,142 100,140 C96,142 88,146 78,138 Z" fill="#5A3A22" stroke={INK} strokeWidth={4} />}
				{kind === 'farmer' && (
					<g>
						<path d="M0,80 C20,62 180,62 200,80 C180,92 20,92 0,80 Z" fill="#E8C35A" stroke={INK} strokeWidth={5} />
						<path d="M52,76 C52,30 148,30 148,76 Z" fill="#E8C35A" stroke={INK} strokeWidth={6} />
						<path d="M54,66 C80,60 120,60 146,66" stroke="#B8332B" strokeWidth={8} fill="none" />
						<path d="M76,184 L76,214 M124,184 L124,214" stroke={INK} strokeWidth={5} />
					</g>
				)}
				{kind === 'politician' && (
					<g>
						<path d="M86,176 L100,196 L114,176 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
						<path d="M96,184 L104,184 L108,232 L100,242 L92,232 Z" fill="#B8332B" stroke={INK} strokeWidth={4} />
						<path d="M48,100 C40,50 160,50 152,100 C136,80 64,80 48,100 Z" fill="#9AA3AA" stroke={INK} strokeWidth={6} />
					</g>
				)}
				{kind === 'birder' && (
					<g>
						<path d="M10,80 C24,66 176,66 190,80 C176,90 24,90 10,80 Z" fill="#6E8A4A" stroke={INK} strokeWidth={5} />
						<path d="M54,76 C54,34 146,34 146,76 Z" fill="#6E8A4A" stroke={INK} strokeWidth={6} />
						<rect x={72} y={186} width={22} height={30} rx={6} fill="#3A3A3A" stroke={INK} strokeWidth={4} />
						<rect x={106} y={186} width={22} height={30} rx={6} fill="#3A3A3A" stroke={INK} strokeWidth={4} />
						<path d="M60,160 C70,184 130,184 140,160" fill="none" stroke={INK} strokeWidth={3} />
					</g>
				)}
				{kind === 'cleopatra' && (
					<g>
						<path d="M42,128 C30,40 170,40 158,128 L160,184 L134,184 L138,100 C120,82 80,82 62,100 L66,184 L40,184 Z" fill="#1E1A24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M62,98 L70,74 L130,74 L138,98" fill="none" stroke="#1E1A24" strokeWidth={14} />
						<path d="M48,80 C80,64 120,64 152,80" fill="none" stroke="#E8B923" strokeWidth={10} />
						<path d="M100,52 C92,56 94,70 100,76 C106,70 108,56 100,52 Z" fill="#E8B923" stroke={INK} strokeWidth={4} />
						<path d="M68,104 L56,100 M132,104 L144,100" stroke={INK} strokeWidth={5} />
						<path d="M64,182 C84,206 116,206 136,182" fill="none" stroke="#2F5FA8" strokeWidth={10} />
						<path d="M60,182 C84,214 116,214 140,182" fill="none" stroke="#E8B923" strokeWidth={6} transform="translate(0 10)" />
					</g>
				)}
				{kind === 'egyptian' && (
					<g>
						<path d="M46,104 C40,50 160,50 154,104 C140,84 60,84 46,104 Z" fill="#1E1A24" stroke={INK} strokeWidth={6} />
						<rect x={60} y={226} width={80} height={10} rx={4} fill="#E8B923" stroke={INK} strokeWidth={3} />
					</g>
				)}
				{kind === 'professor' && (
					<g>
						<path d="M58,72 C58,52 142,52 142,72 Z" fill="#1E1A24" stroke={INK} strokeWidth={5} />
						<path d="M30,56 L100,32 L170,56 L100,80 Z" fill="#1E1A24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						<path d="M100,56 L156,64 L160,98" fill="none" stroke="#E8B923" strokeWidth={5} />
						<path d="M86,176 L100,200 L114,176 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
						<path d="M70,160 C80,176 120,176 130,160" fill="none" stroke="#C8C8C8" strokeWidth={10} />
					</g>
				)}
				{kind === 'aztec' && (
					<g>
						{[-60, -36, -12, 12, 36, 60].map((a, i) => (
							<ellipse key={a} cx={100} cy={40} rx={11} ry={40} fill={i % 2 ? '#2E9C8E' : '#C8202A'} stroke={INK} strokeWidth={4} transform={`rotate(${a} 100 90)`} />
						))}
						<path d="M48,92 C60,68 140,68 152,92" fill="#E8B923" stroke={INK} strokeWidth={6} />
						<path d="M60,184 L140,184 L134,206 L66,206 Z" fill="#E8B923" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{kind === 'townswoman' && (
					<g>
						<path d="M40,130 C30,44 170,44 160,130 L150,186 C140,170 136,120 132,96 C116,80 84,80 68,96 C64,120 60,170 50,186 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M70,156 C80,176 120,176 130,156" fill="none" stroke="#FFFFFF" strokeWidth={9} />
						<path d="M64,224 L136,224" stroke="#3A2A1E" strokeWidth={8} />
						<path d="M54,250 C48,266 52,272 60,272 M146,250 C152,266 148,272 140,272" fill="none" stroke={INK} strokeWidth={4} />
					</g>
				)}
				{kind === 'townsman' && (
					<g>
						<path d="M60,74 C40,50 22,58 18,92 C16,104 28,106 32,96 C36,80 46,74 62,84 Z" fill="#A8402E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
						<path d="M46,104 C38,42 162,42 154,104 L158,168 C140,176 134,170 138,156 L136,100 C118,84 82,84 64,100 L62,156 C66,170 60,176 42,168 Z" fill="#A8402E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M62,226 C90,234 110,234 138,226" fill="none" stroke="#C9A86A" strokeWidth={8} />
					</g>
				)}
				{kind === 'physician' && (
					<g>
						<path d="M50,92 C44,36 156,36 150,92 C134,78 66,78 50,92 Z" fill="#1E1A24" stroke={INK} strokeWidth={6} />
						<path d="M76,170 L100,186 L124,170 L120,182 L100,196 L80,182 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
						<path d="M100,196 L100,262" stroke="#4A4A55" strokeWidth={4} />
					</g>
				)}
				{kind === 'councillor' && (
					<g>
						<path d="M44,88 C40,52 160,52 156,88 C164,96 150,104 140,98 C120,92 80,92 60,98 C50,104 36,96 44,88 Z" fill="#1E1A24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
						<path d="M58,176 C70,200 80,250 76,268 M142,176 C130,200 120,250 124,268" fill="none" stroke="#C9A86A" strokeWidth={16} />
						<path d="M58,176 C70,200 80,250 76,268 M142,176 C130,200 120,250 124,268" fill="none" stroke={INK} strokeWidth={3} strokeDasharray="4 8" />
						<circle cx={100} cy={206} r={10} fill="#E8B923" stroke={INK} strokeWidth={4} />
						<path d="M70,160 C80,190 120,190 130,160" fill="#6B4A2E" stroke={INK} strokeWidth={5} />
					</g>
				)}
				{kind === 'musician' && (
					<g>
						<path d="M48,92 C44,48 156,48 152,92 C136,80 64,80 48,92 Z" fill="#C8202A" stroke={INK} strokeWidth={6} />
						<path d="M140,70 C170,40 190,20 196,6 C180,24 156,40 132,60 Z" fill="#F3EBD3" stroke={INK} strokeWidth={4} />
						<path d="M60,186 L140,186" stroke="#E8B923" strokeWidth={8} />
						<path d="M60,186 L140,186" stroke={INK} strokeWidth={3} strokeDasharray="6 6" />
					</g>
				)}
				{kind === 'priest' && (
					<g>
						<path d="M54,96 C50,60 150,60 146,96 C130,86 70,86 54,96 Z" fill="#1E1A24" stroke={INK} strokeWidth={6} />
						<path d="M60,180 L62,264 M140,180 L138,264" stroke="#1E1A24" strokeWidth={12} />
						<path d="M100,192 L100,236 M86,206 L114,206" stroke="#E8B923" strokeWidth={8} strokeLinecap="round" />
					</g>
				)}
				{kind === 'modern' && <path d="M48,96 C40,46 160,46 152,96 C130,76 70,76 48,96 Z" fill="#3A2A1E" stroke={INK} strokeWidth={6} />}
				{kind === 'barbarian' && <path d="M46,100 C40,40 160,40 154,100 L140,84 L128,98 L114,80 L100,96 L86,80 L72,98 L60,84 Z" fill="#B07A45" stroke={INK} strokeWidth={6} />}
				{kind === 'barbarian' && <path d="M70,150 C80,190 120,190 130,150" fill="#B07A45" stroke={INK} strokeWidth={5} />}
				{(kind === 'historian' || kind === 'senator') && <path d="M50,80 C60,40 140,40 150,80" fill="#E8E8E8" stroke={INK} strokeWidth={6} />}
			</g>
		</S>
	);
};

export const Bubble: React.FC<{text: string; w?: number; size?: number; tail?: 'left' | 'right'; think?: boolean; big?: boolean; children?: React.ReactNode}> = ({text, w = 360, size = 64, tail = 'left', think, big, children}) => {
	const h = w * 0.55;
	return (
		<div style={{position: 'relative', width: w, height: h + 50}}>
			<svg width={w} height={h + 50} style={{position: 'absolute', overflow: 'visible'}}>
				{think ? (
					<>
						<path d={`M${w * 0.12},${h * 0.6} C${-10},${h * 0.2} ${w * 0.25},${-10} ${w * 0.45},${h * 0.12} C${w * 0.6},${-20} ${w * 1.02},${h * 0.05} ${w * 0.9},${h * 0.45} C${w * 1.05},${h * 0.8} ${w * 0.7},${h * 1.02} ${w * 0.5},${h * 0.9} C${w * 0.3},${h * 1.05} ${0},${h * 0.95} ${w * 0.12},${h * 0.6} Z`} fill="white" stroke={INK} strokeWidth={LW} />
						<circle cx={tail === 'left' ? w * 0.2 : w * 0.8} cy={h + 12} r={14} fill="white" stroke={INK} strokeWidth={6} />
						<circle cx={tail === 'left' ? w * 0.12 : w * 0.88} cy={h + 40} r={8} fill="white" stroke={INK} strokeWidth={5} />
					</>
				) : (
					<path d={`M30,4 H${w - 30} Q${w - 4},4 ${w - 4},30 V${h - 30} Q${w - 4},${h - 4} ${w - 30},${h - 4} H${tail === 'left' ? 110 : w - 70} L${tail === 'left' ? 50 : w - 50},${h + 44} L${tail === 'left' ? 70 : w - 110},${h - 4} H30 Q4,${h - 4} 4,${h - 30} V30 Q4,4 30,4 Z`} fill="white" stroke={INK} strokeWidth={LW} />
				)}
			</svg>
			<div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: big ? BIG : HAND, fontSize: size, color: big ? '#C8202A' : INK, ...(big ? {WebkitTextStroke: `4px ${INK}`, paintOrder: 'stroke fill'} : {})}}>
				{children ?? text}
			</div>
		</div>
	);
};

// Mediterranean as a cartoon map. `fill` 0..1 = how much is Roman red. split: west grey / east gold.
export const MedMap: React.FC<{w?: number; fill?: number; split?: number; crack?: number}> = ({w = 1100, fill = 1, split = 0, crack = 0}) => {
	const land = '#CDB57A';
	const eu = 'M0,0 H1100 V540 C1070,480 1060,420 1050,370 C1000,345 920,340 860,345 C830,345 815,320 800,300 C780,300 760,320 745,350 C735,375 715,385 700,370 C690,340 685,300 670,270 C640,240 600,210 560,190 C540,180 520,180 515,190 C540,230 590,280 630,320 C645,335 640,345 625,340 C610,335 600,345 605,370 C598,390 580,392 572,378 C560,340 520,300 480,270 C465,262 455,258 445,250 C420,232 400,222 370,222 C340,225 320,240 300,262 C280,290 250,320 200,335 C150,348 80,345 0,345 Z';
	const af = 'M0,605 V480 C80,470 160,462 240,455 C300,450 350,440 390,430 C410,425 425,440 430,460 C450,490 520,510 600,515 C680,520 720,490 780,495 C860,500 940,500 1000,505 C1050,510 1080,530 1100,540 V605 Z';
	const it = 'M540,402 C560,390 600,395 612,405 C592,426 556,426 540,402 Z';
	const lands = (fillc: string) => (
		<g fill={fillc} stroke={INK} strokeWidth={6} strokeLinejoin="round">
			<path d={eu} />
			<path d={af} />
			<path d={it} />
		</g>
	);
	return (
		<S w={w} h={w * 0.55} vb="0 0 1100 605">
			<defs>
				<clipPath id="mapframe"><rect x={4} y={4} width={1092} height={597} rx={20} /></clipPath>
				<clipPath id="rome"><path d="M0,250 C150,205 260,150 380,118 C480,95 560,118 640,165 C760,205 900,225 1100,245 V585 C900,568 700,582 500,572 C300,562 150,562 0,545 Z" /></clipPath>
				<clipPath id="west"><rect x={0} y={0} width={598} height={605} /></clipPath>
				<clipPath id="east"><rect x={598} y={0} width={510} height={605} /></clipPath>
			</defs>
			<g clipPath="url(#mapframe)">
				<rect x={4} y={4} width={1092} height={597} fill="#7EC8E3" />
				{lands(land)}
				{fill > 0 && split === 0 && <g clipPath="url(#rome)" opacity={Math.min(1, fill)}>{lands('#D9574A')}</g>}
				{split > 0 && (
					<>
						<g clipPath="url(#rome)"><g clipPath="url(#west)">{lands('#9A958C')}</g></g>
						<g clipPath="url(#rome)"><g clipPath="url(#east)">{lands('#E8B923')}</g></g>
						<path d="M598,120 L598,560" stroke={INK} strokeWidth={10} strokeDasharray="24 14" />
					</>
				)}
				{crack > 0 && <path d="M455,255 L330,300 L250,280 M455,255 L620,400 L760,380 M455,255 L470,420 L430,540 M455,255 L560,120 L540,40" stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" />}
			</g>
			<rect x={4} y={4} width={1092} height={597} rx={20} fill="none" stroke={INK} strokeWidth={LW} />
			<circle cx={455} cy={255} r={13} fill={INK} />
			<path d="M380,140 Q430,170 448,240" fill="none" stroke={INK} strokeWidth={5} />
			<text x={300} y={135} fontFamily={HAND} fontSize={52} fill={INK}>rome</text>
		</S>
	);
};

export const Laurel: React.FC<{s?: number}> = ({s = 1}) => (
	<S w={160 * s} h={90 * s} vb="0 0 160 90">
		{[-1, 1].map((d) => (
			<g key={d}>
				<path d={`M80,80 C${80 + d * 60},78 ${80 + d * 75},40 ${80 + d * 62},10`} fill="none" stroke={INK} strokeWidth={6} />
				{[0, 1, 2, 3].map((i) => (
					<ellipse key={i} cx={80 + d * (30 + i * 11)} cy={70 - i * 18} rx={14} ry={7} fill="#3E8E3E" stroke={INK} strokeWidth={4} transform={`rotate(${d * (-30 - i * 15)} ${80 + d * (30 + i * 11)} ${70 - i * 18})`} />
				))}
			</g>
		))}
	</S>
);

export const Tomb: React.FC<{label?: string; s?: number}> = ({label = 'RIP', s = 1}) => (
	<S w={130 * s} h={170 * s} vb="0 0 130 170">
		<path d="M10,166 V60 C10,5 120,5 120,60 V166 Z" fill={F.rock} stroke={INK} strokeWidth={7} />
		<text x={65} y={92} textAnchor="middle" fontFamily={HAND} fontSize={36} fill={INK}>{label}</text>
	</S>
);

export const Throne: React.FC<{s?: number}> = ({s = 1}) => (
	<S w={240 * s} h={320 * s} vb="0 0 240 320">
		<path d="M40,316 V30 C40,8 200,8 200,30 V316" fill="#E8B923" stroke={INK} strokeWidth={LW} />
		<rect x={20} y={170} width={200} height={50} rx={10} fill="#C8202A" stroke={INK} strokeWidth={LW} />
		<path d="M30,220 V316 M210,220 V316" stroke={INK} strokeWidth={14} />
		<circle cx={120} cy={70} r={22} fill="#C8202A" stroke={INK} strokeWidth={6} />
	</S>
);

export const Coin: React.FC<{s?: number}> = ({s = 1}) => (
	<S w={90 * s} h={90 * s} vb="0 0 90 90">
		<circle cx={45} cy={45} r={40} fill="#D8D8D8" stroke={INK} strokeWidth={6} />
		<circle cx={45} cy={45} r={27} fill="none" stroke="#9C9C9C" strokeWidth={4} />
		<text x={45} y={57} textAnchor="middle" fontFamily={BIG} fontSize={34} fill="#9C9C9C">D</text>
	</S>
);

export const Calendar: React.FC<{text: string; s?: number}> = ({text, s = 1}) => (
	<S w={200 * s} h={220 * s} vb="0 0 200 220">
		<rect x={6} y={20} width={188} height={194} rx={12} fill="white" stroke={INK} strokeWidth={LW} />
		<rect x={6} y={20} width={188} height={55} rx={12} fill="#C8202A" stroke={INK} strokeWidth={LW} />
		<path d="M55,8 V40 M145,8 V40" stroke={INK} strokeWidth={10} />
		<text x={100} y={160} textAnchor="middle" fontFamily={BIG} fontSize={70} fill={INK}>{text}</text>
	</S>
);

export const Boom: React.FC<{s?: number; text?: string}> = ({s = 1, text = 'BOOM'}) => (
	<S w={520 * s} h={380 * s} vb="0 0 520 380">
		<path d="M260,10 L300,110 L410,40 L380,150 L510,170 L390,230 L460,350 L320,280 L260,375 L210,280 L70,350 L130,230 L10,170 L140,150 L110,40 L220,110 Z" fill="#FFD23F" stroke={INK} strokeWidth={LW} />
		<path d="M260,80 L285,150 L350,115 L330,180 L410,190 L330,225 L370,290 L290,255 L260,310 L230,255 L150,290 L190,225 L110,190 L190,180 L170,115 L235,150 Z" fill="#F28C28" />
		<text x={260} y={225} textAnchor="middle" fontFamily={BIG} fontSize={100} fill="white" stroke={INK} strokeWidth={8} paintOrder="stroke">{text}</text>
	</S>
);

export const Board: React.FC<{w?: number; h?: number; children?: React.ReactNode}> = ({w = 900, h = 520, children}) => (
	<div style={{position: 'relative', width: w, height: h}}>
		<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
			<path d={`M30,20 C20,5 ${w / 2},8 ${w - 30},12 C${w - 6},14 ${w - 10},40 ${w - 12},${h / 2} C${w - 6},${h - 20} ${w - 20},${h - 6} ${w / 2},${h - 10} C30,${h - 4} 8,${h - 14} 10,${h / 2} C8,60 10,30 30,20 Z`} fill="#B9B3AA" stroke={INK} strokeWidth={10} />
		</svg>
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
	</div>
);

// ---------- reaction symbols & small icons ----------
export const Sym: React.FC<{kind: 'qq' | 'steam' | 'vein' | 'sweat' | 'stars' | 'zzz' | 'motion' | 'hearts' | 'dots'; s?: number}> = ({kind, s = 1}) => {
	const ink = {stroke: INK, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	const body: Record<string, React.ReactNode> = {
		qq: (
			<g fontFamily={HAND} fontSize={130} fill={INK} fontWeight={700}>
				<text x={0} y={120} transform="rotate(-12 30 80)">?</text>
				<text x={70} y={100} transform="rotate(10 100 60)">?</text>
			</g>
		),
		steam: (
			<g fill="#FFFFFF" {...ink}>
				<path d="M20,140 C-10,110 30,90 10,60 C40,70 60,40 50,20 C80,40 90,80 70,100 C100,100 100,140 70,140 Z" />
				<path d="M120,140 C100,120 120,100 110,80 C130,90 150,80 150,60 C170,90 170,120 150,140 Z" />
			</g>
		),
		vein: <path d="M14,44 Q44,44 44,14 M64,14 Q64,44 94,44 M94,64 Q64,64 64,94 M44,94 Q44,64 14,64" fill="none" stroke="#C8202A" strokeWidth={13} strokeLinecap="round" />,
		sweat: <path d="M40,10 C60,50 70,70 70,85 C70,105 50,115 40,115 C25,115 10,105 10,85 C10,70 25,45 40,10 Z" fill="#7EC8E3" {...ink} strokeWidth={6} />,
		stars: (
			<g fill="#FFD23F" {...ink} strokeWidth={6}>
				{[[30, 60], [110, 20], [180, 70]].map(([x, y], i) => (
					<path key={i} d={`M${x},${y - 28} L${x + 9},${y - 9} L${x + 28},${y - 6} L${x + 13},${y + 8} L${x + 18},${y + 28} L${x},${y + 17} L${x - 18},${y + 28} L${x - 13},${y + 8} L${x - 28},${y - 6} L${x - 9},${y - 9} Z`} />
				))}
			</g>
		),
		zzz: <g fontFamily={HAND} fill={INK}><text x={0} y={120} fontSize={60}>z</text><text x={45} y={80} fontSize={80}>z</text><text x={100} y={40} fontSize={100}>Z</text></g>,
		motion: <g {...ink} fill="none"><path d="M0,20 H140 M30,70 H170 M0,120 H120" /></g>,
		hearts: <g fill="#E0457B" {...ink} strokeWidth={5}><path d="M40,30 C40,10 10,10 10,35 C10,55 40,70 40,80 C40,70 70,55 70,35 C70,10 40,10 40,30 Z" /><path d="M120,60 C120,45 98,45 98,63 C98,78 120,88 120,96 C120,88 142,78 142,63 C142,45 120,45 120,60 Z" /></g>,
		dots: <g fill={INK}><circle cx={20} cy={60} r={12} /><circle cx={70} cy={60} r={12} /><circle cx={120} cy={60} r={12} /></g>,
	};
	return <svg width={200 * s} height={150 * s} viewBox="0 0 200 150" style={{overflow: 'visible', display: 'block'}}>{body[kind]}</svg>;
};

// absolutely positioned, centred on (x,y); no animation
export const At: React.FC<{x: number; y: number; children: React.ReactNode; rot?: number; anchor?: 'center' | 'bottom'}> = ({x, y, children, rot = 0, anchor = 'center'}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,${anchor === 'bottom' ? '-100%' : '-50%'}) rotate(${rot}deg)`}}>{children}</div>
);

export const Skyline: React.FC<{w?: number; fire?: boolean}> = ({w = 1600, fire}) => (
	<div style={{position: 'relative', width: w, height: w * 0.32}}>
		<svg width={w} height={w * 0.32} viewBox="0 0 1600 512" style={{position: 'absolute', overflow: 'visible'}}>
			<path d="M0,512 V220 H200 V150 H330 V260 H520 L520,120 C520,40 700,40 700,120 V260 H900 V80 L980,30 L1060,80 V260 H1250 V170 H1400 V240 H1600 V512 Z" fill="#EDE3B5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			{[260, 600, 980, 1320].map((x) => [0, 1, 2].map((k) => <rect key={x + '-' + k} x={x - 60 + k * 45} y={330} width={22} height={120} fill="#D9CC94" stroke={INK} strokeWidth={5} />))}
		</svg>
		{fire && [[265, 150], [610, 40], [980, 30], [1320, 170], [120, 220], [800, 260], [1500, 240]].map(([x, y], i) => (
			<div key={i} style={{position: 'absolute', left: (x / 1600) * w, top: (y / 512) * w * 0.32, transform: 'translate(-50%,-90%)'}}><Fire s={(1.1 + (i % 3) * 0.3) * (w / 1600)} /></div>
		))}
	</div>
);

export const Stamp: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 100, color = '#C8202A'}) => (
	<div style={{border: `10px solid ${color}`, borderRadius: 16, padding: '6px 34px', fontFamily: BIG, fontSize: size, color, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.55)'}}>{text}</div>
);
