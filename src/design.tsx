import {createContext, useContext, type CSSProperties} from 'react';
import {Easing, interpolate, spring} from 'remotion';

export const FPS = 30;
export const FRAMES = 35 * FPS;

export const ink = '#17171b';
export const yellow = '#ffda34';
export const mint = '#78efbf';
export const blue = '#8aabff';
export const cream = '#fff8e9';
export const mono = '"JetBrains Mono", monospace';
export const line = `6px solid ${ink}`;

export type ThemeId = 'cream' | 'midnight' | 'slate' | 'terminal' | 'cinematic';

export type Theme = {
  id: ThemeId;
  bg: string;
  dot: string;
  surface: string;
  ink: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
  keyword: string;
  number: string;
  captionBg: string;
  captionFg: string;
  handleFg: string;
};

export const THEMES: Record<ThemeId, Theme> = {
  cream: {
    id: 'cream',
    bg: '#fff8e9',
    dot: '#d6cbb6',
    surface: '#ffffff',
    ink: '#17171b',
    muted: '#6c6b73',
    primary: '#ffda34',
    secondary: '#78efbf',
    accent: '#8aabff',
    keyword: '#2647bc',
    number: '#993617',
    captionBg: '#17171b',
    captionFg: '#ffffff',
    handleFg: '#993617',
  },
  midnight: {
    id: 'midnight',
    bg: '#0d111a',
    dot: '#1f293d',
    surface: '#161e2e',
    ink: '#f1f5f9',
    muted: '#94a3b8',
    primary: '#4da3ff',
    secondary: '#36f1cd',
    accent: '#ffcf33',
    keyword: '#7cb8ff',
    number: '#ff9e64',
    captionBg: '#1e293b',
    captionFg: '#f8fafc',
    handleFg: '#36f1cd',
  },
  slate: {
    id: 'slate',
    bg: '#f4f6fb',
    dot: '#d3dceb',
    surface: '#ffffff',
    ink: '#121826',
    muted: '#64748b',
    primary: '#818cf8',
    secondary: '#34d399',
    accent: '#fbbf24',
    keyword: '#4338ca',
    number: '#b45309',
    captionBg: '#121826',
    captionFg: '#ffffff',
    handleFg: '#4338ca',
  },
  terminal: {
    id: 'terminal',
    bg: '#08120d',
    dot: '#132a1e',
    surface: '#0e1d15',
    ink: '#e2fce9',
    muted: '#7bb58d',
    primary: '#4ade80',
    secondary: '#38bdf8',
    accent: '#facc15',
    keyword: '#38bdf8',
    number: '#facc15',
    captionBg: '#13271d',
    captionFg: '#e2fce9',
    handleFg: '#4ade80',
  },
  cinematic: {
    id: 'cinematic',
    bg: '#0c0806',
    dot: '#1f140d',
    surface: '#19110c',
    ink: '#f9efe2',
    muted: '#c7a987',
    primary: '#f59e0b',
    secondary: '#fbbf24',
    accent: '#ea580c',
    keyword: '#fbbf24',
    number: '#f97316',
    captionBg: 'rgba(12, 8, 6, 0.82)',
    captionFg: '#fff7ed',
    handleFg: '#fbbf24',
  },
};

export function getTheme(id?: ThemeId): Theme {
  return THEMES[id ?? 'cream'] ?? THEMES.cream;
}

const ThemeContext = createContext<Theme>(THEMES.cream);
export const ThemeProvider = ThemeContext.Provider;
export const useTheme = () => useContext(ThemeContext);

export const panel = (background: string, shadow = 12, borderColor = ink): CSSProperties => ({
  background,
  border: `6px solid ${borderColor}`,
  borderRadius: 28,
  boxShadow: `${shadow}px ${shadow}px 0 ${borderColor}`,
});

export const center: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const column: CSSProperties = {...center, flexDirection: 'column'};

export const pop = (frame: number, delay = 0, durationInFrames = 19) =>
  spring({
    frame: frame - delay,
    fps: FPS,
    durationInFrames,
    config: {damping: 15, mass: 0.9, stiffness: 195},
  });

export const ease = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export function Underline({progress, color}: {progress: number; color?: string}) {
  const t = useTheme();
  return (
    <svg
      viewBox="0 0 720 65"
      preserveAspectRatio="none"
      style={{position: 'absolute', width: '101%', height: '29%', left: 0, top: '96%', overflow: 'visible'}}
    >
      <path
        d="M8 49 Q295 -1 707 18 Q600 17 434 51"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress}
        fill="none"
        stroke={color ?? t.keyword}
        strokeWidth={17}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Spark({size, color}: {size: number; color?: string}) {
  const t = useTheme();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path
        d="M50 4 Q55 43 96 50 Q55 56 50 96 Q44 56 4 50 Q44 43 50 4Z"
        fill={color ?? t.primary}
        stroke={t.ink}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Heading({title, frame}: {title: string; frame: number}) {
  return (
    <div
      style={{
        alignSelf: 'flex-start',
        width: 'fit-content',
        position: 'relative',
        fontSize: Math.min(130, 1320 / title.length),
        fontWeight: 1000,
        lineHeight: 1,
        letterSpacing: '-0.065em',
      }}
    >
      {title}
      <Underline progress={ease(frame, 4, 21)} />
    </div>
  );
}

export function Tokens({values, frame, focus = -1}: {values: string[]; frame: number; focus?: number}) {
  const t = useTheme();
  const size = Math.min(132, 850 / values.length - 12);
  return (
    <div style={{...center, gap: 12}}>
      {values.map((value, i) => (
        <div
          key={i}
          style={{
            ...center,
            ...panel(focus === i ? t.primary : t.surface, 7, t.ink),
            color: focus === i && t.id !== 'cream' && t.id !== 'slate' ? '#0d111a' : t.ink,
            width: size,
            height: size * 1.08,
            borderRadius: 18,
            fontFamily: mono,
            fontSize: size * Math.min(0.55, 1.22 / value.length),
            transform: `scale(${pop(frame, i * 2, 15)})`,
          }}
        >
          {value}
        </div>
      ))}
    </div>
  );
}
