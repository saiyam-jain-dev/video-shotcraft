import type {CSSProperties} from 'react';
import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './model';

export const ink = '#17171b';
export const yellow = '#ffda34';
export const mint = '#78efbf';
export const blue = '#8aabff';
export const cream = '#fff8e9';
export const mono = '"JetBrains Mono", monospace';
export const line = `6px solid ${ink}`;
export const panel = (background: string, shadow = 12): CSSProperties => ({
  background, border: line, borderRadius: 28, boxShadow: `${shadow}px ${shadow}px 0 ${ink}`,
});
export const center: CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
export const column: CSSProperties = {...center, flexDirection: 'column'};
export const pop = (frame: number, delay = 0, durationInFrames = 19) => spring({
  frame: frame - delay, fps: FPS, durationInFrames,
  config: {damping: 15, mass: 0.9, stiffness: 195},
});
export const ease = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });

export function Underline({progress}: {progress: number}) {
  return (
    <svg viewBox="0 0 720 65" preserveAspectRatio="none"
      style={{position: 'absolute', width: '101%', height: '29%', left: 0, top: '96%', overflow: 'visible'}}>
      <path d="M8 49 Q295 -1 707 18 Q600 17 434 51" pathLength={1} strokeDasharray={1}
        strokeDashoffset={1 - progress} fill="none" stroke="#3158ed" strokeWidth={17}
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Spark({size, color = yellow}: {size: number; color?: string}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M50 4 Q55 43 96 50 Q55 56 50 96 Q44 56 4 50 Q44 43 50 4Z"
        fill={color} stroke={ink} strokeWidth="6" strokeLinejoin="round"/>
    </svg>
  );
}

export function Heading({title, frame}: {title: string; frame: number}) {
  return (
    <div style={{alignSelf: 'flex-start', width: 'fit-content', position: 'relative', fontSize: Math.min(130, 1320 / title.length),
      fontWeight: 1000, lineHeight: 1, letterSpacing: '-0.065em'}}>
      {title}
      <Underline progress={ease(frame, 4, 21)} />
    </div>
  );
}

export function Tokens({values, frame, focus = -1}: {
  values: string[]; frame: number; focus?: number;
}) {
  const size = Math.min(132, 850 / values.length - 12);
  return (
    <div style={{...center, gap: 12}}>
      {values.map((value, i) => (
        <div key={i} style={{...center, ...panel(focus === i ? yellow : 'white', 7),
          width: size, height: size * 1.08, borderRadius: 18, fontFamily: mono,
          fontSize: size * Math.min(0.55, 1.22 / value.length),
          transform: `scale(${pop(frame, i * 2, 15)})`}}>
          {value}
        </div>
      ))}
    </div>
  );
}
