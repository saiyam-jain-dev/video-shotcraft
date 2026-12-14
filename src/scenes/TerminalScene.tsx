import {Heading, center, ease, mono, panel, pop, useTheme} from '../design';
import type {SceneProps} from '../model';

export function TerminalScene({scene, frame, cue, cues}: SceneProps<'terminal'>) {
  const t = useTheme();
  return (
    <div>
      <Heading title={scene.title} frame={frame} />
      <div
        style={{
          ...panel('#12151f', 12, t.ink),
          color: '#f8fafc',
          marginTop: 64,
          overflow: 'hidden',
          transform: `scale(${0.94 + 0.06 * pop(frame)})`,
        }}
      >
        <div
          style={{
            ...center,
            justifyContent: 'space-between',
            padding: '18px 28px',
            borderBottom: `6px solid ${t.ink}`,
            background: t.primary,
            color: '#17171b',
            fontFamily: mono,
            fontSize: 34,
            fontWeight: 800,
          }}
        >
          <span>{scene.shell ?? 'terminal'}</span>
          <div style={{display: 'flex', gap: 10}}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
              <div
                key={i}
                style={{width: 20, height: 20, borderRadius: '50%', background: c, border: '3px solid #17171b'}}
              />
            ))}
          </div>
        </div>
        <div style={{padding: '32px 30px', display: 'flex', flexDirection: 'column', gap: 22, fontFamily: mono}}>
          {scene.blocks.map((block, i) => {
            if (cue < block.cue) return null;
            const age = Math.max(0, frame - (cues[block.cue] ?? 0));
            const progress = block.kind === 'cmd' ? ease(age, 0, 14) : 1;
            const visibleChars = Math.max(1, Math.round(block.text.length * progress));
            const shown = block.kind === 'cmd' ? block.text.slice(0, visibleChars) : block.text;
            const badgeColor =
              block.kind === 'ok'
                ? '#78efbf'
                : block.kind === 'warn'
                  ? '#ffda34'
                  : block.kind === 'cmd'
                    ? '#8aabff'
                    : '#cbd5e1';
            const prefix =
              block.kind === 'cmd' ? '$ ' : block.kind === 'ok' ? '✓ ' : block.kind === 'warn' ? '! ' : '› ';
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                  fontSize: Math.min(36, 1050 / Math.max(18, block.text.length)),
                  lineHeight: 1.35,
                  opacity: ease(age, 0, 6),
                  color: block.kind === 'out' ? '#cbd5e1' : '#ffffff',
                }}
              >
                <span style={{color: badgeColor, fontWeight: 900}}>{prefix}</span>
                <span style={{wordBreak: 'break-word', flex: 1}}>
                  {shown}
                  {block.kind === 'cmd' && progress < 1 ? '▌' : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
