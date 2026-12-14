import {Heading, center, ease, mono, panel, pop, useTheme} from '../design';
import type {SceneProps} from '../model';

export function StepsScene({scene, frame, cue, cues}: SceneProps<'steps'>) {
  const t = useTheme();
  const cardText = '#17171b';
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
      <Heading title={scene.title} frame={frame} />
      {scene.subtitle ? (
        <div
          style={{
            marginTop: 28,
            fontSize: 34,
            fontFamily: mono,
            textTransform: 'uppercase',
            letterSpacing: 2,
            color: t.muted,
          }}
        >
          {scene.subtitle}
        </div>
      ) : (
        <div style={{height: 18}} />
      )}
      <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
        {scene.items.map((item, i) => {
          const unlocked = cue >= item.cue;
          const active = unlocked && (i === scene.items.length - 1 || cue < scene.items[i + 1].cue);
          const age = frame - (cues[item.cue] ?? 0);
          const bg = active ? t.primary : unlocked ? t.secondary : t.surface;
          const fg = active || unlocked ? cardText : t.ink;
          return (
            <div
              key={i}
              style={{
                ...panel(bg, active ? 12 : 7, t.ink),
                color: fg,
                padding: '24px 30px',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                opacity: unlocked ? 1 : 0.35,
                transform: `translateX(${(1 - pop(unlocked ? age : 0, 0, 16)) * 28}px) scale(${active ? 1.02 : 1})`,
              }}
            >
              <div
                style={{
                  ...center,
                  ...panel(active ? t.surface : t.accent, 4, t.ink),
                  color: t.ink,
                  minWidth: 74,
                  height: 74,
                  borderRadius: 18,
                  fontFamily: mono,
                  fontSize: 34,
                  fontWeight: 900,
                }}
              >
                {item.badge}
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 4, flex: 1}}>
                <span style={{fontSize: Math.min(48, 900 / item.title.length), fontWeight: 950, letterSpacing: '-0.04em'}}>
                  {item.title}
                </span>
                <span style={{fontSize: 33, fontWeight: 650, opacity: ease(age, 0, 8) * 0.9 + 0.1}}>
                  {item.detail}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
