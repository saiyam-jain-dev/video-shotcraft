import {blue, center, column, ink, mint, panel, pop, Spark, Tokens, yellow} from '../design';
import {lesson, type SceneProps} from '../model';

export function OutroScene({scene, frame, cues}: SceneProps<'outro'>) {
  const reveal = pop(frame, cues[cues.length - 1]);
  return (
    <div style={{...column, gap: 91, transform: `translateY(${165 * (1 - reveal)}px)`}}>
      <div style={{...panel('white'), ...column, color: ink, width: '100%', position: 'relative',
        gap: 47, padding: '87px 12px 75px', transform: `rotate(${-1.5 * pop(frame)}deg)`}}>
        <div style={{...panel(yellow, 8), position: 'absolute', left: 43, top: -61,
          padding: '5px 38px', fontSize: 62, fontWeight: 950, transform: 'rotate(-4deg)'}}>
          {scene.title}
        </div>
        <div style={{position: 'absolute', top: -74, right: 27}}>
          <Spark size={137} color={mint}/>
        </div>
        <div style={{fontSize: Math.min(155, 1160 / scene.prompt.length),
          letterSpacing: '-0.07em', fontWeight: 1000}}>
          {scene.prompt}
        </div>
        <Tokens values={scene.tokens} frame={frame - 3}/>
      </div>
      <div style={{...panel(mint), ...column, color: ink, position: 'relative', width: '98%',
        padding: '63px 10px', gap: 17,
        transform: `translateY(${50 * (1 - reveal)}px) scale(${0.9 + 0.1 * reveal})`,
        opacity: Math.min(1, reveal)}}>
        <div style={{...panel(blue, 7), ...center, position: 'absolute', right: 19,
          top: -57, borderRadius: '50%', width: 117, height: 117, transform: 'rotate(10deg)'}}>
          <svg width="65" height="65" viewBox="0 0 65 65">
            <path d="M32 8v49M8 32h49" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round"/>
          </svg>
        </div>
        <div style={{fontSize: 54, letterSpacing: '-0.035em'}}>{scene.cta}</div>
        <div style={{fontSize: Math.min(107, 1300 / lesson.handle.length), fontWeight: 1000,
          letterSpacing: '-0.06em', lineHeight: 1.06}}>
          {lesson.handle}
        </div>
      </div>
    </div>
  );
}
