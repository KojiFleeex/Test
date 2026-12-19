import React from 'react';
import {Composition} from 'remotion';
import {Sheet} from './Sheet';
import {KrogSheet} from './KrogSheet';
import {FlatSheet} from './FlatSheet';
import {Profile, Banner} from './Branding';
import {ThumbRome, ThumbRomeA, ThumbRomeB, ThumbRomeC, ThumbRomeD, ThumbRomeE, ThumbRome2A, ThumbRome2B, ThumbRome2C, ThumbVikingA, ThumbVikingB, ThumbVikingC, ThumbSpartanA, ThumbSpartanB, ThumbSpartanC, ThumbSpartanD, ThumbSpartanE, ThumbSpartanF, ThumbSpartanG, ThumbSpartanH, ThumbEmuA, ThumbEmuB, ThumbEmuC, ThumbEmuD, ThumbEmuE, ThumbCleoA, ThumbCleoB, ThumbCleoC, ThumbCleoD, ThumbDanceA, ThumbDanceB, ThumbDanceC, ThumbDanceD} from "./Thumb";
import {CostumeSheet, VikingSheet, VikingProps, SpartanSheet, SpartanPeople, SpartanProps, EmuSheet, EmuPeople, EmuProps, CleoSheet, CleoPeople, CleoProps, DanceSheet, DancePeople, DanceProps} from './CostumeSheet';
import {FullVideo, FULL_TOTAL} from './video/full/FullVideo';
import {VikingVideo, VIKING_TOTAL} from './video/viking/VikingVideo';
import {SpartanVideo, SPARTAN_TOTAL} from './video/spartan/SpartanVideo';
import {EmuVideo, EMU_TOTAL} from './video/emu/EmuVideo';
import {CleoVideo, CLEO_TOTAL} from './video/cleo/CleoVideo';
import {DanceVideo, DANCE_TOTAL} from './video/dance/DanceVideo';
import {RomeVideo, TOTAL} from './video/Video';

export const Root: React.FC = () => (
	<>
		<Composition id="Sheet" component={Sheet} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="KrogSheet" component={KrogSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="FlatSheet" component={FlatSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="Profile" component={Profile} durationInFrames={1} fps={30} width={800} height={800} />
		<Composition id="ThumbRome" component={ThumbRome} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRomeA" component={ThumbRomeA} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRomeB" component={ThumbRomeB} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRomeC" component={ThumbRomeC} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRomeD" component={ThumbRomeD} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRomeE" component={ThumbRomeE} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRome2A" component={ThumbRome2A} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRome2B" component={ThumbRome2B} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbRome2C" component={ThumbRome2C} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbVikingA" component={ThumbVikingA} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbVikingB" component={ThumbVikingB} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbVikingC" component={ThumbVikingC} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanA" component={ThumbSpartanA} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanB" component={ThumbSpartanB} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanC" component={ThumbSpartanC} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanD" component={ThumbSpartanD} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanE" component={ThumbSpartanE} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanF" component={ThumbSpartanF} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanG" component={ThumbSpartanG} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbSpartanH" component={ThumbSpartanH} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbEmuA" component={ThumbEmuA} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbEmuB" component={ThumbEmuB} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbEmuC" component={ThumbEmuC} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbEmuD" component={ThumbEmuD} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbEmuE" component={ThumbEmuE} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbCleoD" component={ThumbCleoD} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbCleoC" component={ThumbCleoC} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbCleoB" component={ThumbCleoB} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbCleoA" component={ThumbCleoA} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbDanceA" component={ThumbDanceA} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbDanceB" component={ThumbDanceB} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbDanceC" component={ThumbDanceC} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="ThumbDanceD" component={ThumbDanceD} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
		<Composition id="Rome" component={RomeVideo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{audio: true}} />
		<Composition id="VikingProps" component={VikingProps} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="SpartanSheet" component={SpartanSheet} durationInFrames={1} fps={30} width={1920} height={560} />
		<Composition id="EmuSheet" component={EmuSheet} durationInFrames={1} fps={30} width={1920} height={560} />
		<Composition id="EmuPeople" component={EmuPeople} durationInFrames={1} fps={30} width={1920} height={420} />
		<Composition id="CleoSheet" component={CleoSheet} durationInFrames={1} fps={30} width={1920} height={560} />
		<Composition id="DanceSheet" component={DanceSheet} durationInFrames={1} fps={30} width={1920} height={560} />
		<Composition id="DancePeople" component={DancePeople} durationInFrames={1} fps={30} width={1920} height={400} />
		<Composition id="DanceProps" component={DanceProps} durationInFrames={1} fps={30} width={1920} height={1000} />
		<Composition id="CleoPeople" component={CleoPeople} durationInFrames={1} fps={30} width={1920} height={420} />
		<Composition id="CleoProps" component={CleoProps} durationInFrames={1} fps={30} width={1920} height={900} />
		<Composition id="EmuProps" component={EmuProps} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="SpartanProps" component={SpartanProps} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="SpartanPeople" component={SpartanPeople} durationInFrames={1} fps={30} width={1920} height={420} />
		<Composition id="VikingSheet" component={VikingSheet} durationInFrames={1} fps={30} width={1920} height={560} />
		<Composition id="CostumeSheet" component={CostumeSheet} durationInFrames={1} fps={30} width={1920} height={560} />
		<Composition id="Full" component={FullVideo} durationInFrames={FULL_TOTAL} fps={30} width={1920} height={1080} />
		<Composition id="Viking" component={VikingVideo} durationInFrames={VIKING_TOTAL} fps={30} width={1920} height={1080} />
		<Composition id="Spartan" component={SpartanVideo} durationInFrames={SPARTAN_TOTAL} fps={30} width={1920} height={1080} />
		<Composition id="Emu" component={EmuVideo} durationInFrames={EMU_TOTAL} fps={30} width={1920} height={1080} />
		<Composition id="Cleo" component={CleoVideo} durationInFrames={CLEO_TOTAL} fps={30} width={1920} height={1080} />
		<Composition id="Dance" component={DanceVideo} durationInFrames={DANCE_TOTAL} fps={30} width={1920} height={1080} />
	</>
);
