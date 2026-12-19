import * as DP from './video/dance/props';
import * as CP from './video/cleo/props';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {KrogFlat, KrogFlatProps} from './KrogFlat';
import {Roman} from './video/kit';
import {Comb, Bowl, Longship, Helmet} from './video/viking/props';
import {Emu, LewisGun, Truck, Wheat, Fence, Crate, Paper, Medal, Arms} from './video/emu/props';
import {Baby, Basket, Reeds, Fox, Broth, Bread, Shield, Bones, Mountain, Altar, Amphi} from './video/spartan/props';
const L: KrogFlatProps[] = [
	{costume: 'toga', hat: 'laurel', mouth: 'smirk'},
	{costume: 'emperor', hat: 'crown', right: 'shrug', hold: 'coin', mouth: 'grin'},
	{costume: 'armor', hat: 'helmet', right: 'fistUp', hold: 'sword', brow: 'angry', mouth: 'open'},
	{hat: 'furhat', right: 'fistUp', hold: 'torch', eyes: 'wide', mouth: 'o'},
	{right: 'shrug', hold: 'scroll', glasses: true, mouth: 'open'},
];
const V: KrogFlatProps[] = [
	{costume: 'viking', hat: 'horns', right: 'fistUp', hold: 'axe', mouth: 'grin'},
	{costume: 'viking', hat: 'viking', right: 'thumb', mouth: 'smirk'},
	{costume: 'viking', right: 'shrug', hold: 'comb', mouth: 'grin'},
	{costume: 'viking', dirt: true, eyes: 'side', mouth: 'frown', brow: 'worried'},
	{dirt: true, right: 'shrug', hold: 'soap', mouth: 'o', eyes: 'wide'},
];
export const VikingSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{V.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
export const CostumeSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{L.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);

export const VikingProps: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30, flexWrap: 'wrap'}}>
		<Roman kind="viking" h={300} mouth="smile" /><Roman kind="vikingWoman" h={300} mouth="smile" /><Roman kind="monk" h={300} eyes="angry" /><Roman kind="traveller" h={300} mouth="o" /><Roman kind="modern" h={300} />
		<Comb w={220} /><Bowl w={300} dirty /><Longship w={500} /><Helmet w={160} horns /><Helmet w={160} />
	</AbsoluteFill>
);

const SP: KrogFlatProps[] = [
	{costume: 'spartan', right: 'fistUp', hold: 'spear', mouth: 'grin', brow: 'angry'},
	{costume: 'spartan', hat: 'spartan', right: 'thumb', hold: 'shield', mouth: 'smirk'},
	{costume: 'spartan', hold: 'fox', eyes: 'side', mouth: 'flat', brow: 'worried'},
	{costume: 'spartan', right: 'shrug', hold: 'bowl', mouth: 'frown', eyes: 'squint'},
	{right: 'wave', mouth: 'grin'},
];
export const SpartanSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{SP.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
export const SpartanPeople: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		<Roman kind="spartan" h={300} eyes="angry" arm="stab" /><Roman kind="spartanBoy" h={220} mouth="o" /><Roman kind="elder" h={300} /><Roman kind="archaeologist" h={300} mouth="smile" /><Roman kind="athenian" h={300} mouth="smile" /><Roman kind="king" h={300} eyes="angry" />
	</AbsoluteFill>
);
export const SpartanProps: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30, flexWrap: 'wrap', gap: 20}}>
		<Baby w={180} /><Basket w={240} baby /><Basket w={200} /><Reeds w={120} /><Reeds w={300} bed /><Fox w={220} /><Broth w={240} /><Bread w={180} /><Shield w={180} />
		<Bones w={260} /><Mountain w={520} pit /><Altar w={220} /><Amphi w={560} />
	</AbsoluteFill>
);
const EM: KrogFlatProps[] = [
	{costume: 'digger', hat: 'slouch', right: 'fistUp', hold: 'rifle', mouth: 'grin', brow: 'angry'},
	{costume: 'digger', hat: 'slouch', right: 'thumb', mouth: 'smirk'},
	{costume: 'digger', hat: 'slouch', right: 'shrug', mouth: 'o', eyes: 'wide', brow: 'worried'},
	{costume: 'digger', right: 'point', mouth: 'open'},
];
export const EmuSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{EM.map((p, i) => <div key={i} style={{width: 340, height: 400}}><KrogFlat {...p} /></div>)}
		<Emu w={200} /><Emu w={200} pose="run" /><Emu w={200} pose="smug" medal />
	</AbsoluteFill>
);
export const EmuPeople: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		<Roman kind="digger" h={300} /><Roman kind="major" h={300} eyes="angry" /><Roman kind="farmer" h={300} mouth="smile" /><Roman kind="politician" h={300} mouth="o" /><Roman kind="birder" h={300} mouth="smile" />
	</AbsoluteFill>
);
export const EmuProps: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30, flexWrap: 'wrap', gap: 20}}>
		<LewisGun w={300} jam /><Truck w={420} gun /><Wheat w={400} /><Wheat w={300} eaten /><Fence w={300} broken />
		<Crate w={220} /><Paper w={300} /><Medal w={100} /><Arms w={360} />
	</AbsoluteFill>
);
const CL: KrogFlatProps[] = [
	{costume: 'pharaoh', hat: 'nemes', right: 'point', mouth: 'grin'},
	{costume: 'pharaoh', hat: 'nemes', right: 'shrug', hold: 'scroll', mouth: 'o', eyes: 'wide'},
	{right: 'chin', glasses: true, mouth: 'flat', brow: 'raised'},
	{costume: 'toga', right: 'thumb', mouth: 'smirk', glasses: true},
];
export const CleoSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{CL.map((p, i) => <div key={i} style={{width: 400, height: 500}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
export const CleoPeople: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		<Roman kind="cleopatra" h={300} mouth="smile" /><Roman kind="egyptian" h={300} /><Roman kind="professor" h={300} mouth="o" /><Roman kind="aztec" h={300} /><Roman kind="athenian" h={300} arm="out" /><Roman kind="traveller" h={300} />
	</AbsoluteFill>
);
export const CleoProps: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 20, flexWrap: 'wrap', gap: 16}}>
		<CP.Pyramid w={300} old /><CP.Sphinx w={260} /><CP.Phone w={80} /><CP.Mammoth w={240} /><CP.TRex w={240} /><CP.Stego w={260} /><CP.Shark w={260} /><CP.Tree w={140} />
		<CP.Oxford w={200} /><CP.AztecTemple w={240} /><CP.Fax w={180} /><CP.CalendarPage w={160} text="69 BC" /><CP.Camera w={100} />
		<CP.Timeline w={1200} pins={[{x: 0, label: 'PYRAMID'}, {x: 0.55, label: 'CLEOPATRA', color: '#E8B923'}, {x: 1, label: 'IPHONE', color: '#2F5FA8'}]} gaps={[{a: 0, b: 1, label: '2,500 YRS'}, {a: 1, b: 2, label: '2,075 YRS', color: '#C8202A'}]} />
	</AbsoluteFill>
);

const DA: KrogFlatProps[] = [
	{costume: 'peasant', hat: 'hood', right: 'wave', left: 'fistUp', kick: true, lean: -8, mouth: 'grin', eyes: 'wide'},
	{costume: 'peasant', right: 'shrug', mouth: 'o', eyes: 'wide', brow: 'worried'},
	{costume: 'peasant', hat: 'hood', redshoes: true, right: 'thumb', mouth: 'smirk'},
	{costume: 'peasant', sit: true, seat: '#8A5A34', eyes: 'closed', mouth: 'open', redshoes: true},
	{costume: 'peasant', hat: 'hood', right: 'point', glasses: true, mouth: 'open'},
];
export const DanceSheet: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		{DA.map((p, i) => <div key={i} style={{width: 400, height: 500}}><KrogFlat {...p} /></div>)}
	</AbsoluteFill>
);
export const DancePeople: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30}}>
		<Roman kind="townswoman" h={300} mouth="smile" arm="up" run /><Roman kind="townsman" h={300} mouth="o" /><Roman kind="physician" h={300} eyes="angry" arm="out" /><Roman kind="councillor" h={300} /><Roman kind="musician" h={300} mouth="smile" /><Roman kind="priest" h={300} arm="up" />
	</AbsoluteFill>
);
export const DanceProps: React.FC = () => (
	<AbsoluteFill style={{background: '#F8F4D6', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: 30, flexWrap: 'wrap', gap: 20}}>
		<DP.Fiddle w={110} /><DP.Drum w={170} /><DP.Stage w={520} sign="DANCE HERE" /><DP.RedShoe w={180} /><DP.Cathedral w={230} />
		<DP.Chronicle w={360} head="1518" sub="400?" /><DP.Rye w={80} /><DP.Rye w={80} ergot /><DP.Shrine w={360} /><DP.Decree w={300} />
	</AbsoluteFill>
);
