import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile} from 'remotion';
import {ease, mono, useTheme} from '../design';
import type {SceneProps} from '../model';

const EMBERS = Array.from({length: 18}, (_, i) => ({
  x: (i * 53 + 17) % 100,
  y0: (i * 37 + 11) % 100,
  size: 4 + (i % 4) * 2,
  speed: 0.35 + (i % 5) * 0.14,
  drift: ((i % 3) - 1) * 14,
}));

export function CinematicScene({scene, frame, cue, cues}: SceneProps<'cinematic'>) {
  const t = useTheme();
  const active = scene.clips.filter(c => c.cue <= cue).length - 1;
  const clip = scene.clips[active];
  const start = cues[clip.cue] ?? 0;
  const end = active < scene.clips.length - 1 ? (cues[scene.clips[active + 1].cue] ?? start + 90) : start + 150;
  const progress = ease(frame, start, Math.max(start + 15, end));
  const scale = interpolate(progress, [0, 1], [clip.zoomFrom, clip.zoomTo]);

  const mediaStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
    display: 'block',
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#090604', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: `${clip.panX}% ${clip.panY}%`,
          transform: `scale(${scale})`,
          opacity: ease(frame - start, 0, 8),
        }}
      >
        {clip.kind === 'image' ? (
          <Img src={staticFile(clip.src)} style={mediaStyle} />
        ) : (
          <OffthreadVideo
            src={staticFile(clip.src)}
            muted={clip.muted ?? true}
            startFrom={clip.startFrom ?? 0}
            style={mediaStyle}
          />
        )}
      </div>

      {/* Warm cinematic vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 40%, rgba(10,6,4,0.72) 100%), linear-gradient(to bottom, rgba(10,6,4,0.62) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 64%, rgba(10,6,4,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating fire embers */}
      {clip.embers ? (
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'}}>
          {EMBERS.map((e, i) => {
            const y = ((e.y0 - frame * e.speed) % 110 + 110) % 110 - 5;
            const x = e.x + Math.sin(frame * 0.05 + i) * e.drift * 0.15;
            const flicker = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.14 + i * 1.7));
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${x}%`,
                  top: `${y}%`,
                  width: e.size,
                  height: e.size * 1.4,
                  borderRadius: '50%',
                  background: i % 2 === 0 ? t.primary : '#fb923c',
                  boxShadow: `0 0 ${e.size * 2.5}px ${t.primary}`,
                  opacity: flicker * 0.85,
                  transform: 'rotate(18deg)',
                }}
              />
            );
          })}
        </div>
      ) : null}

      {/* Optional speaker / scene title badge */}
      {clip.speaker ? (
        <div
          style={{
            position: 'absolute',
            left: 75,
            bottom: 430,
            padding: '10px 24px',
            borderRadius: 14,
            background: 'rgba(18, 12, 8, 0.78)',
            border: `2px solid ${t.primary}`,
            color: t.primary,
            fontFamily: mono,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          {clip.speaker}
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
