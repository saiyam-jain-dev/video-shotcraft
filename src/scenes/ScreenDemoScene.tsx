import {Img, OffthreadVideo, interpolate, staticFile} from 'remotion';
import {Heading, center, column, ease, mono, panel, pop, useTheme} from '../design';
import type {SceneProps} from '../model';

export function ScreenDemoScene({scene, frame, cue, cues}: SceneProps<'screen'>) {
  const t = useTheme();
  const {steps} = scene;
  const active = steps.filter(s => s.cue <= cue).length - 1;
  const current = steps[active];
  const previous = steps[Math.max(0, active - 1)];
  const age = frame - cues[current.cue];
  const move = ease(age, 0, 16);

  const zoom = interpolate(move, [0, 1], [previous.zoom, current.zoom]);
  const panX = interpolate(move, [0, 1], [previous.panX, current.panX]);
  const panY = interpolate(move, [0, 1], [previous.panY, current.panY]);
  const pulse = 1 + 0.14 * Math.sin(frame * 0.25);

  const mediaStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
    display: 'block',
  };

  return (
    <div style={{...column, alignItems: 'stretch'}}>
      <Heading title={scene.title} frame={frame} />
      <div
        style={{
          ...panel(t.surface, 12, t.ink),
          marginTop: 58,
          overflow: 'hidden',
          transform: `scale(${0.92 + 0.08 * pop(frame)})`,
        }}
      >
        <div
          style={{
            ...center,
            justifyContent: 'space-between',
            padding: '16px 26px',
            borderBottom: `6px solid ${t.ink}`,
            background: t.accent,
            color: '#17171b',
          }}
        >
          <div style={{display: 'flex', gap: 10}}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
              <div
                key={i}
                style={{width: 20, height: 20, borderRadius: '50%', background: c, border: '3px solid #17171b'}}
              />
            ))}
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,0.88)',
              border: '3px solid #17171b',
              borderRadius: 12,
              padding: '4px 18px',
              fontFamily: mono,
              fontSize: 25,
              maxWidth: 560,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {scene.url ?? 'screen-recording.mp4'}
          </div>
          <div style={{width: 56}} />
        </div>
        <div style={{position: 'relative', width: '100%', height: 610, overflow: 'hidden', background: '#0e1017'}}>
          <div
            style={{
              width: '100%',
              height: '100%',
              transformOrigin: `${panX}% ${panY}%`,
              transform: `scale(${zoom})`,
            }}
          >
            {scene.kind === 'image' ? (
              <Img src={staticFile(scene.src)} style={mediaStyle} />
            ) : (
              <OffthreadVideo
                src={staticFile(scene.src)}
                muted={scene.muted ?? true}
                startFrom={scene.startFrom ?? 0}
                style={mediaStyle}
              />
            )}
            {current.pointer ? (
              <div
                style={{
                  position: 'absolute',
                  left: `${current.pointer.x}%`,
                  top: `${current.pointer.y}%`,
                  transform: `translate(-50%, -50%) scale(${pulse})`,
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    border: `6px solid ${t.primary}`,
                    background: 'rgba(255, 218, 52, 0.22)',
                    boxShadow: '0 0 0 4px #17171b',
                  }}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div
        style={{
          ...panel(t.secondary, 10, t.ink),
          ...column,
          color: '#17171b',
          marginTop: 42,
          padding: '28px 24px',
          gap: 8,
          transform: `translateY(${14 * (1 - pop(age))}px)`,
        }}
      >
        <span style={{fontSize: Math.min(54, 1150 / current.note.length), fontFamily: mono, fontWeight: 800}}>
          {current.note}
        </span>
        <span style={{fontSize: 40, letterSpacing: '-0.03em'}}>{current.detail}</span>
      </div>
    </div>
  );
}
