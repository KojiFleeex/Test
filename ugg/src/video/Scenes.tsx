import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {F} from '../KrogFlat';
import {Pop, Krog, Word, Ground, Column, Fire, Rock, Roman, Bubble, MedMap, Laurel, Tomb, Throne, Coin, Calendar, Boom, Board, boil, INK} from './kit';

type SP = {d: number}; // scene length in frames
const sec = (s: number) => Math.round(s * 30);

// wraps every scene: cream bg + slow punch-in
const Stage: React.FC<{d: number; children: React.ReactNode; bg?: string; zoom?: number}> = ({d, children, bg = F.bg, zoom = 0.05}) => {
	const f = useCurrentFrame();
	const z = 1 + interpolate(f, [0, d], [0, zoom], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------------- HOOK ----------------
const H1: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		{[260, 520, 1400, 1660].map((x, i) => (
			<React.Fragment key={x}>
				<Pop x={x} y={965} at={i * 4}>
					<Column h={i % 2 ? 360 : 440} broken={i === 2} />
				</Pop>
				<Pop x={x} y={965 - (i % 2 ? 360 : 440) + (i === 2 ? 90 : 20)} at={18 + i * 5}>
					<Fire s={1.2} />
				</Pop>
			</React.Fragment>
		))}
		<Pop x={960} y={1000} at={8}><svg width={1600} height={500} style={{overflow: 'visible'}}><path d="M0,500 V200 H260 V120 H420 V260 H640 V60 L760,0 L880,60 V260 H1120 V150 H1300 V230 H1600 V500 Z" fill="#E4D9A6" stroke={INK} strokeWidth={8} /></svg></Pop>
		{[220, 460, 760, 1160, 1450].map((x, i) => <Pop key={'b' + x} x={x} y={x === 760 ? 560 : 760} at={14 + i * 4}><Fire s={1.8} /></Pop>)}
		<Krog x={960} y={1300} h={1000} p={{left: 'shrug', right: 'hang', eyes: 'small', mouth: 'flat'}} alt={{at: sec(3), p: {eyes: 'side', brow: 'worried'}}} />
		<Pop x={1280} y={1060} at={sec(1.6)}>
			<Rock s={1.4} label="ROCK" />
		</Pop>
		<Word text="rome." x={330} y={120} size={110} />
		<Word text="(on fire)" x={1600} y={120} at={sec(3.2)} size={90} />
	</Stage>
);

const H2: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const x = interpolate(f, [0, d], [-200, 2150]);
	return (
		<Stage d={d} zoom={0}>
			<Ground y={960} />
			<Pop x={300} y={965}><Column h={400} /></Pop>
			<Pop x={300} y={600}><Fire /></Pop>
			<Krog x={1650} y={1380} h={900} p={{eyes: 'side', mouth: 'flat', flip: true}} alt={{at: Math.round(d * 0.6), p: {eyes: 'small'}}} />
			<div style={{position: 'absolute', left: x, top: 960, transform: `translate(-50%,-100%) translateY(${Math.abs(Math.sin(f / 3)) * -30}px) rotate(${8 + boil(f, 3)}deg)`}}>
				<div style={{position: 'absolute', left: 300, top: -200}}><Bubble text="FINE!!" w={420} size={120} big /></div>
				<Roman kind="senator" h={600} mouth="scream" eyes="wide" arm="up" />
				<div style={{position: 'absolute', left: 60, top: 430}}><Fire s={0.8} /></div>
			</div>
			
		</Stage>
	);
};

const H3: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const second = f > d * 0.5;
	return (
		<Stage d={d}>
			<Ground y={960} />
			{!second ? (
				<>
					{[1250, 1420, 1590, 1760].map((x, i) => (
						<Pop key={x} x={x} y={965} at={i * 3}><Column h={520} /></Pop>
					))}
					<Pop x={1500} y={470} at={12}><Laurel s={2} /></Pop>
					<Krog x={560} y={1350} h={1000} p={{eyes: 'wide', brow: 'raised', mouth: 'o'}} />
					<Word text="biggest empire" x={1500} y={200} size={90} />
				</>
			) : (
				<>
					<Krog x={700} y={1350} h={1000} p={{eyes: 'side', mouth: 'flat'}} />
					<Pop x={1350} y={900} at={Math.round(d * 0.5) + 2}><Rock s={2} label="ROCK" /></Pop>
					<Word text="...his rock." x={1300} y={300} at={Math.round(d * 0.5) + 6} size={100} />
				</>
			)}
		</Stage>
	);
};

const H4: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		<Krog x={560} y={1350} h={1000} talk p={{left: 'scratch', eyes: 'side', brow: 'worried', mouth: 'o'}} />
		<Pop x={1300} y={560} at={4} wiggle={1}>
			<Bubble text="" w={700} think>
				<svg width={520} height={260} viewBox="0 0 520 260">
					<path d="M40,240 L220,30 L300,30 L480,240 Z" fill="#9A958C" stroke={INK} strokeWidth={8} />
					<path d="M260,50 V90 M260,120 V160 M260,190 V235" stroke="#FFD23F" strokeWidth={12} />
				</svg>
			</Bubble>
		</Pop>
		<Word text="ROADS GOOD." x={1300} y={720} at={sec(2.6)} size={110} big color="#3E8E3E" />
		<Word text="Krog just walk." x={1300} y={850} at={sec(3.6)} size={80} />
	</Stage>
);

const H5: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	return (
		<Stage d={d}>
			<Pop x={960} y={940}><MedMap w={1300} fill={interpolate(f, [10, d * 0.8], [0.02, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Pop>
			<Word text="1000+ years" y={110} size={120} at={6} />
			
			<Krog x={1720} y={1080} h={420} p={{right: 'point', glasses: true, brow: 'raised', mouth: 'open', flip: true}} at={8} />
		</Stage>
	);
};

const H6: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	return (
		<Stage d={d}>
			<div style={{transform: `rotate(${f > d * 0.25 ? boil(f, 2) : 0}deg)`}}>
				<Pop x={960} y={800}><MedMap w={1000} crack={interpolate(f, [d * 0.15, d * 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Pop>
			</div>
			<Word text="KAPUT." y={120} at={sec(0.6)} size={130} big color="#C8202A" />
			<Pop x={260} y={1060} at={Math.round(d * 0.5)}><Roman kind="historian" h={480} mouth="scream" eyes="angry" arm="up" /></Pop>
			<Pop x={1660} y={1060} at={Math.round(d * 0.55)}><Roman kind="historian" h={480} mouth="scream" eyes="angry" arm="up" flip /></Pop>
			<Pop x={420} y={760} at={Math.round(d * 0.55)}><Bubble text="WHY?!" w={260} size={70} /></Pop>
			<Pop x={1500} y={760} at={Math.round(d * 0.62)}><Bubble text="NO, WHY?!" w={300} size={64} tail="right" /></Pop>
		</Stage>
	);
};

const H7: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		<Krog x={460} y={1350} h={1000} p={{eyes: 'small', mouth: 'grin', brow: 'raised'}} alt={{at: sec(3), p: {right: 'thumb'}}} />
		<Pop x={1460} y={965} at={sec(1.6)}><Column h={480} /></Pop>
		<Pop x={1600} y={965} at={sec(1.8)}><Column h={480} /></Pop>
		<Pop x={1530} y={560} at={sec(2)}><Laurel s={2} /></Pop>
		<Word text="dumbest" x={460} y={150} size={100} />
		<Word text="VS" y={520} at={sec(1.4)} size={180} big color="#C8202A" />
		<Word text="smartest" x={1530} y={150} at={sec(2.6)} size={100} />
	</Stage>
);

const H8: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const boomAt = Math.round(d * 0.72);
	return (
		<Stage d={d}>
			<Ground y={960} />
			{f < boomAt ? (
				<>
					{[1, 2, 3, 4, 5].map((n, i) => (
						<Pop key={n} x={360 + i * 300} y={900} at={4 + i * 5} wiggle={1.5}><Rock s={1.4} label={String(n)} /></Pop>
					))}
					<Word text="5 PROBLEMS" y={190} size={130} big color="#C8202A" />
					<Word text="each one: survivable" y={330} at={sec(1.6)} size={80} />
				</>
			) : (
				<>
					<Pop x={960} y={900} at={boomAt}><Boom s={2.1} /></Pop>
					<Krog x={1650} y={1000} h={420} at={boomAt + 3} p={{eyes: 'wide', mouth: 'o', brow: 'raised', left: 'shrug', right: 'shrug', flip: true}} />
				</>
			)}
		</Stage>
	);
};

// ---------------- REFRAME ----------------
const R1: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const strike = interpolate(f, [d * 0.55, d * 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<Stage d={d}>
			<Pop x={1150} y={830}>
				<Board w={1000} h={480}>
					<div style={{position: 'relative', fontFamily: "'Patrick Hand'", fontSize: 110, color: INK}}>
						fell in 1 day
						<div style={{position: 'absolute', left: -10, top: '52%', height: 12, width: `${strike * 105}%`, background: '#C8202A', transform: 'rotate(-4deg)'}} />
					</div>
				</Board>
			</Pop>
			<Krog x={330} y={1250} h={900} p={{right: 'point', glasses: true, brow: 'raised', mouth: 'open'}} />
			{strike >= 1 && <Word text="NOPE" x={1540} y={420} size={140} big color="#C8202A" rot={-12} />}
			<Word text="FIRST, A FIX." y={130} size={110} big color="#2D6CC0" />
		</Stage>
	);
};

const R2: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const marker = interpolate(f, [0, d * 0.45], [200, 1520], {extrapolateRight: 'clamp'});
	const late = f > d * 0.55;
	return (
		<Stage d={d}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<line x1={160} y1={620} x2={1760} y2={620} stroke={INK} strokeWidth={10} />
				{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={200 + i * 264} y1={595} x2={200 + i * 264} y2={645} stroke={INK} strokeWidth={8} />)}
				{late && <rect x={720} y={580} width={800} height={80} fill="#C8202A" opacity={0.25} />}
				{late && <path d="M760,600 l40,30 l30,-25 l40,35 M1000,600 l30,30 l40,-28 M1250,600 l30,32 l35,-30" stroke="#C8202A" strokeWidth={8} fill="none" />}
			</svg>
			<div style={{position: 'absolute', left: marker, top: 450, transform: 'translateX(-50%)'}}><Calendar text="476" s={0.8} /></div>
			<Word text="476 AD" x={1520} y={760} at={Math.round(d * 0.4)} size={110} big color="#C8202A" />
			<Word text="the end (West)" x={1520} y={860} at={Math.round(d * 0.45)} size={70} />
			<Word text="trouble started way earlier" x={1000} y={300} at={Math.round(d * 0.58)} size={90} rot={-3} />
			<Krog x={260} y={1250} h={620} p={{left: 'scratch', eyes: 'up', brow: 'worried', mouth: 'o'}} />
		</Stage>
	);
};

const R3: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	return (
		<Stage d={d}>
			<Pop x={960} y={900}><MedMap w={1240} split={interpolate(f, [10, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Pop>
			<Word text="WEST: fell" x={640} y={140} at={sec(0.8)} size={100} color="#5E5A53" />
			<Word text={'EAST: until 1453'} x={1340} y={140} at={Math.round(d * 0.5)} size={100} color="#B8860B" />
		</Stage>
	);
};

const R4: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const rocks = [0.2, 0.4, 0.58, 0.74];
	return (
		<Stage d={d}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M0,0 H1920 V200 C1700,260 1500,180 1300,240 C1100,290 900,210 700,250 C500,290 300,210 0,260 Z" fill="#A88B6A" stroke={INK} strokeWidth={10} />
			</svg>
			{rocks.map((r, i) => {
				const t0 = d * r;
				if (f < t0) return null;
				const y = Math.min(260 + (f - t0) * (f - t0) * 2.2, 930 - i * 40);
				const last = i === rocks.length - 1;
				const yy = last ? Math.min(260 + (f - t0) * (f - t0) * 2.2, 560) : y;
				return <div key={i} style={{position: 'absolute', left: last ? 1450 : 300 + i * 260, top: yy, transform: 'translate(-50%,-100%)'}}><Rock s={0.8 + i * 0.35} /></div>;
			})}
			<Krog x={1450} y={1350} h={1000} p={{eyes: 'up', brow: 'worried', mouth: 'frown', flip: true}} alt={{at: Math.round(d * 0.74) + 8, p: {eyes: 'closed', mouth: 'o'}}} />
			{f > d * 0.74 + 8 && <Word text="BONK" x={1650} y={420} size={110} big color="#F28C28" rot={10} />}
			<Word text="one small rock" y={470} at={Math.round(d * 0.5)} size={100} x={620} />
			<Word text="at a time." y={580} x={620} at={Math.round(d * 0.65)} size={100} />
		</Stage>
	);
};

// ---------------- #1 EMPEROR ROULETTE ----------------
const C1: React.FC<SP> = ({d}) => (
	<Stage d={d} zoom={0.03}>
		<Pop x={1080} y={860}>
			<Board w={1100} h={560}>
				<div style={{fontFamily: "'Luckiest Guy'", fontSize: 150, color: '#C8202A', WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill'}}>#1</div>
				<div style={{fontFamily: "'Patrick Hand'", fontSize: 130, color: INK, marginTop: -10}}>Emperor Roulette</div>
			</Board>
		</Pop>
		<Krog x={330} y={1300} h={900} at={4} p={{right: 'point', shades: true, mouth: 'smirk'}} />
	</Stage>
);

const E1: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const page = 1 + Math.floor(f / 8) * 2;
	const heads = ['senator', 'emperor', 'general', 'general2'] as const;
	return (
		<Stage d={d}>
			<Ground y={960} />
			<Pop x={1300} y={965}><Throne s={1.6} /></Pop>
			<div style={{position: 'absolute', left: 1300, top: 900, transform: 'translate(-50%,-100%)'}}>
				<Roman kind={heads[Math.floor(f / 8) % 4]} h={360} mouth="smile" />
			</div>
			<Pop x={500} y={600} at={6}><Calendar text={`${Math.min(page, 99)}`} s={1.4} /></Pop>
			<Word text="new boss" x={500} y={160} size={100} at={4} />
			<Word text="every 2 years" x={500} y={710} size={90} at={sec(1.5)} />
			<Word text="year" x={500} y={420} size={50} color="white" at={6} />
		</Stage>
	);
};

const E2: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const hit = f > d * 0.45;
	return (
		<Stage d={d}>
			<Ground y={960} />
			<div style={{position: 'absolute', left: 960, top: 980, transform: `translate(-50%,-100%) rotate(${hit ? 80 : 0}deg)`, transformOrigin: '50% 95%'}}>
				<Roman kind="emperor" h={620} mouth={hit ? 'x' : 'smile'} eyes={hit ? 'x' : 'dot'} />
			</div>
			<Pop x={470} y={1000}><Roman kind="guard" h={580} eyes="angry" arm={hit ? 'stab' : 'down'} /></Pop>
			<Pop x={1450} y={1000} at={4}><Roman kind="guard" h={580} eyes="angry" arm={hit ? 'stab' : 'down'} flip /></Pop>
			<Word text="his OWN bodyguards" y={150} at={sec(0.6)} size={100} />
			{hit && <Word text="MURDERED" y={300} size={130} big color="#C8202A" rot={-6} />}
		</Stage>
	);
};

const E3: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const n = Math.round(interpolate(f, [d * 0.3, d * 0.9], [0, 26], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	return (
		<Stage d={d}>
			<Word text="235 – 284 AD" y={110} size={110} big color="#2D6CC0" />
			{Array.from({length: n}).map((_, i) => (
				<div key={i} style={{position: 'absolute', left: 150 + (i % 9) * 185, top: 230 + Math.floor(i / 9) * 150}}>
					<Laurel s={1.05} />
				</div>
			))}
			<Word text={`${n}`} x={960} y={790} size={200} big color="#C8202A" at={Math.round(d * 0.3)} />
			<Word text="emperors (ish)" x={960} y={960} size={80} at={Math.round(d * 0.5)} />
		</Stage>
	);
};

const E4: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<Pop key={i} x={820 + i * 170} y={985} at={i * 3}><Tomb s={0.95} label={i === 5 ? '?' : 'RIP'} /></Pop>
		))}
		<Krog x={380} y={1300} h={950} p={{left: 'shrug', right: 'shrug', eyes: 'up', mouth: 'flat', brow: 'raised'}} />
		<Word text="did not retire." x={1250} y={300} size={110} at={6} />
	</Stage>
);

const E5: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		<Pop x={1150} y={720}>
			<Board w={1150} h={460}>
				<div style={{fontFamily: "'Patrick Hand'", fontSize: 92, color: INK, textAlign: 'center', lineHeight: 1.05}}>
					The Crisis of the
					<br />
					<span style={{fontFamily: "'Luckiest Guy'", fontSize: 120, color: '#C8202A', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill'}}>THIRD CENTURY</span>
				</div>
			</Board>
		</Pop>
		<Krog x={330} y={1150} h={750} p={{right: 'chin', sit: true, eyes: 'up', brow: 'worried', mouth: 'flat'}} />
	</Stage>
);

const E6: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	const clash = Math.floor(f / 5) % 2;
	return (
		<Stage d={d}>
			<Ground y={960} />
			<div style={{position: 'absolute', left: 700 + clash * 40, top: 1020, transform: 'translate(-50%,-100%)'}}><Roman kind="general" h={620} eyes="angry" mouth="scream" arm="stab" /></div>
			<div style={{position: 'absolute', left: 1220 - clash * 40, top: 1020, transform: 'translate(-50%,-100%)'}}><Roman kind="general2" h={620} eyes="angry" mouth="scream" arm="stab" flip /></div>
			<Pop x={960} y={420} at={4}><Boom s={0.8} text="!!" /></Pop>
			<Pop x={1700} y={985} at={Math.round(d * 0.55)}><Roman kind="historian" h={260} mouth="flat" /></Pop>
			<Pop x={1720} y={690} at={Math.round(d * 0.6)}><Bubble text="...hello?" w={280} size={60} tail="right" /></Pop>
			<Word text="generals vs generals" y={150} size={100} at={4} />
			<Word text="(not the enemy)" x={1500} y={330} size={70} at={Math.round(d * 0.6)} />
		</Stage>
	);
};

const E7: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	return (
		<Stage d={d}>
			<Ground y={960} />
			<Krog x={960} y={1250} h={850} talk p={{right: 'fistUp', left: 'fistUp', mouth: 'grin', brow: 'raised'}} />
			<div style={{position: 'absolute', left: 960, top: 330 + boil(f, 4), transform: 'translate(-50%,-100%)'}}><Rock s={2.2} /></div>
			{[300, 500, 1420, 1620].map((x, i) => (
				<div key={x} style={{position: 'absolute', left: x, top: 985, transform: `translate(-50%,-100%) scaleX(${i < 2 ? 1 : -1})`, width: 220, height: 257}}>
					<Krog x={110} y={257} h={257} at={6 + i * 3} p={{eyes: 'closed', mouth: 'smirk', lean: 14}} />
				</div>
			))}
			<Word text="biggest rock = boss" y={80} size={100} at={sec(1.8)} />
			<Word text="simple." x={1550} y={330} size={90} at={sec(3.4)} color="#3E8E3E" />
		</Stage>
	);
};

const E8: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		<Krog x={500} y={1350} h={1000} talk p={{right: 'thumb', mouth: 'frown', brow: 'angry'}} />
		<Pop x={1320} y={600} at={6} rot={-6}>
			<div style={{border: `10px solid #C8202A`, borderRadius: 18, padding: '10px 40px', fontFamily: "'Luckiest Guy'", fontSize: 110, color: '#C8202A', background: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap'}}>TOO MANY BOSS</div>
		</Pop>
		<Word text="nobody do job." x={1320} y={720} size={100} at={sec(1.8)} />
		<Word text="krog verdict:" x={1320} y={200} size={90} />
	</Stage>
);

const E9: React.FC<SP> = ({d}) => {
	const f = useCurrentFrame();
	return (
		<Stage d={d}>
			<Ground y={960} />
			<div style={{position: 'absolute', left: 960, top: 965, transform: `translate(-50%,-100%) rotate(${Math.sin(f / 4) * 6}deg)`, transformOrigin: '50% 100%'}}><Throne s={1.8} /></div>
			<Word text="only HALF the problem" y={150} size={100} at={4} />
		</Stage>
	);
};

const E10: React.FC<SP> = ({d}) => (
	<Stage d={d}>
		<Ground y={960} />
		{[0, 1, 2, 3, 4].map((i) => (
			<Pop key={i} x={220 + i * 260} y={1020} at={i * 3}><Roman kind="soldier" h={470} arm="out" mouth="flat" /></Pop>
		))}
		{[0, 1, 2].map((i) => (
			<Pop key={i} x={1560 + i * 60} y={560 + i * 40} at={sec(1.4) + i * 4} wiggle={4}><Coin s={1.2} /></Pop>
		))}
		<Krog x={1680} y={1300} h={800} p={{left: 'scratch', eyes: 'side', brow: 'worried', mouth: 'o', flip: true}} />
		<Word text="WHO PAYS?" y={170} size={150} big color="#C8202A" at={sec(1.2)} />
	</Stage>
);

export const SCENES: Record<string, React.FC<SP>> = {h1: H1, h2: H2, h3: H3, h4: H4, h5: H5, h6: H6, h7: H7, h8: H8, r1: R1, r2: R2, r3: R3, r4: R4, c1: C1, e1: E1, e2: E2, e3: E3, e4: E4, e5: E5, e6: E6, e7: E7, e8: E8, e9: E9, e10: E10};
