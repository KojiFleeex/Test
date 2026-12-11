import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const stroke = '0 0 2px #000, 0 6px 18px rgba(0,0,0,.85), 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000';

const Word: React.FC<{ text: string; at: number; color?: string; size: number }> = ({ text, at, color = '#fff', size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 11, stiffness: 180 } });
  return (
    <span style={{ display: 'inline-block', margin: '0 14px', color, fontSize: size, transform: `scale(${s})`, opacity: s > 0.01 ? 1 : 0 }}>
      {text}
    </span>
  );
};

export const HookText: React.FC = () => {
  const frame = useCurrentFrame();
  const sub = interpolate(frame, [70, 82], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ fontFamily: '"Arial Black", "DejaVu Sans", sans-serif', fontWeight: 900, textAlign: 'center',
      textShadow: stroke, lineHeight: 1.05, alignItems: 'center', paddingTop: 300 }}>
      <div style={{ width: 960 }}>
        <Word text="DAS" at={2} size={118} />
        <Word text="PASSIERT" at={6} size={118} />
        <br />
        <Word text="JETZT" at={11} size={150} color="#ffd43b" />
        <Word text="IN" at={15} size={118} />
        <br />
        <Word text="DEINEN" at={18} size={118} />
        <Word text="ADERN" at={22} size={118} />
      </div>
      <div style={{ position: 'absolute', bottom: 420, fontSize: 62, color: '#fff', opacity: sub,
        transform: `translateY(${(1 - sub) * 30}px)` }}>
        25 Billionen rote Blutkörperchen
      </div>
    </AbsoluteFill>
  );
};
