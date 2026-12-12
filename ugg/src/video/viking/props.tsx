// Shared Viking props: use these so recurring objects look the same in every shot.
import React from 'react';
import {INK} from '../full/common';

const Svg: React.FC<{w: number; h: number; vb: string; children: React.ReactNode}> = ({w, h, vb, children}) => (
	<svg width={w} height={h} viewBox={vb} style={{display: 'block', overflow: 'visible'}} strokeLinejoin="round" strokeLinecap="round">{children}</svg>
);
export const ANTLER = '#EADBB8';
export const STEEL = '#9AA3AA';
export const NAVY = '#3F6E8C';

// antler comb, w = width in px
export const Comb: React.FC<{w?: number}> = ({w = 300}) => (
	<Svg w={w} h={w * 0.55} vb="0 0 300 165">
		<path d="M20,70 C20,20 280,20 280,70 L280,90 L20,90 Z" fill={ANTLER} stroke={INK} strokeWidth={8} />
		<path d="M30,62 C100,44 200,44 270,62" fill="none" stroke={INK} strokeWidth={4} />
		{[50, 90, 130, 170, 210].map((x) => <circle key={x} cx={x + 20} cy={58} r={6} fill={INK} />)}
		{Array.from({length: 14}, (_, i) => <rect key={i} x={26 + i * 18.5} y={88} width={11} height={70} rx={4} fill={ANTLER} stroke={INK} strokeWidth={5} />)}
	</Svg>
);

// big wooden wash bowl with water; dirty = grey water + floating gunk
export const Bowl: React.FC<{w?: number; dirty?: boolean}> = ({w = 420, dirty}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 420 210">
		<path d="M10,60 C10,190 410,190 410,60 Z" fill="#8A5A34" stroke={INK} strokeWidth={9} />
		<ellipse cx={210} cy={60} rx={200} ry={40} fill={dirty ? '#8E9A7A' : '#9ED3EC'} stroke={INK} strokeWidth={9} />
		{dirty && [[130, 56], [240, 68], [300, 50]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={22} ry={8} fill="#5E6B48" />)}
		<path d="M60,120 C140,150 280,150 360,120" fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
	</Svg>
);

// longship side view, w = width
export const Longship: React.FC<{w?: number}> = ({w = 900}) => (
	<Svg w={w} h={w * 0.5} vb="0 0 900 450">
		<rect x={430} y={60} width={18} height={260} fill="#6B4226" stroke={INK} strokeWidth={7} />
		<path d="M300,80 L580,80 L560,280 L320,280 Z" fill="#F3EBD3" stroke={INK} strokeWidth={8} />
		{[0, 1, 2].map((i) => <path key={i} d={`M${330 + i * 0},${120 + i * 60} L${555},${120 + i * 60}`} stroke="#C8202A" strokeWidth={26} />)}
		<path d="M40,250 C60,400 840,400 860,250 C800,320 100,320 40,250 Z" fill="#8A5A34" stroke={INK} strokeWidth={9} />
		<path d="M40,250 C20,200 30,130 80,120 C110,116 120,150 96,160 C70,170 66,210 80,250" fill="#8A5A34" stroke={INK} strokeWidth={9} />
		<path d="M860,250 C880,200 870,150 840,140" fill="none" stroke={INK} strokeWidth={14} />
		{[180, 290, 400, 510, 620, 730].map((x) => <circle key={x} cx={x} cy={300} r={32} fill={['#C8202A', '#E8B923', NAVY][x % 3]} stroke={INK} strokeWidth={7} />)}
	</Svg>
);

// helmet on its own (for inserts / stamps)
export const Helmet: React.FC<{w?: number; horns?: boolean}> = ({w = 300, horns}) => (
	<Svg w={w} h={w * 0.8} vb="0 0 300 240">
		{horns && <path d="M70,170 C10,160 -10,80 20,20 C40,90 70,120 100,130 Z M230,170 C290,160 310,80 280,20 C260,90 230,120 200,130 Z" fill="#F3EBD3" stroke={INK} strokeWidth={8} />}
		<path d="M40,200 C30,40 270,40 260,200 Z" fill={STEEL} stroke={INK} strokeWidth={9} />
		<path d="M150,60 L150,196 M44,160 C110,140 190,140 256,160" fill="none" stroke={INK} strokeWidth={7} />
		{!horns && <path d="M136,190 L164,190 L160,240 L140,240 Z" fill={STEEL} stroke={INK} strokeWidth={7} />}
	</Svg>
);
