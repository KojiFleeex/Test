import React from 'react';
import {Composition} from 'remotion';
import {Sheet} from './Sheet';
import {KrogSheet} from './KrogSheet';
import {FlatSheet} from './FlatSheet';

export const Root: React.FC = () => (
	<>
		<Composition id="Sheet" component={Sheet} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="KrogSheet" component={KrogSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="FlatSheet" component={FlatSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
	</>
);
