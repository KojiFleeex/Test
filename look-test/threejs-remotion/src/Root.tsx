import { AbsoluteFill, Composition, OffthreadVideo, staticFile } from 'remotion';
import scene from '../../shared/scene.json';
import { BloodScene } from './BloodScene';
import { HookText } from './HookText';

const ThreeVersion: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: scene.colors.fog }}>
    <BloodScene />
    <HookText />
  </AbsoluteFill>
);

// Hybrid: Blender-Render als Video, gleiche Remotion-Textebene darüber
const BlenderVersion: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <OffthreadVideo src={staticFile('blender-raw.mp4')} muted />
    <HookText />
  </AbsoluteFill>
);

export const Root: React.FC = () => {
  const common = { durationInFrames: scene.frames, fps: scene.fps, width: scene.width, height: scene.height };
  return (
    <>
      <Composition id="BloodFlow" component={ThreeVersion} {...common} />
      <Composition id="BlenderWithText" component={BlenderVersion} {...common} />
    </>
  );
};
