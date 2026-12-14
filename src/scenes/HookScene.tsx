import {blue, center, column, ease, ink, mint, panel, pop, Spark, Tokens, Underline, yellow} from '../design';
import type {SceneProps} from '../model';

export function HookScene({scene, frame, cues}: SceneProps<'hook'>) {
  const {keyword, title, tag, focus, tokens} = scene;
  const pitch = Math.min(144, 850 / tokens.length);
  const lens = Math.min(0.91, pitch / 165);
  const scan = ease(frame, 31, Math.max(44, (cues[1] ?? 78) - 4));
  const x = pitch * (focus * scan - (tokens.length - 1) / 2);
  return (
    <div style={{...column, width: '100%'}}>
      <div style={{position: 'relative', ...column, alignSelf: 'stretch', marginTop: 28}}>
        <div style={{...panel(yellow, 15), color: ink, padding: '0 45px 20px 34px', fontWeight: 1000,
          fontSize: Math.min(231, 1260 / keyword.length), letterSpacing: '-0.078em', lineHeight: 1,
          transform: `rotate(-4deg) scale(${0.86 + 0.14 * pop(frame)})`}}>
          {keyword}
        </div>
        <div style={{position: 'absolute', top: -75, right: 7,
          transform: `rotate(12deg) scale(${pop(frame, 5)})`}}>
          <Spark size={120} color={mint}/>
        </div>
        <div style={{fontSize: Math.min(239, 1400 / title.length), position: 'relative',
          fontWeight: 1000, lineHeight: 1.04, marginTop: 24, letterSpacing: '-0.076em',
          transform: `translateY(${(1 - pop(frame, 3)) * 38}px)`}}>
          {title}
          <Underline progress={ease(frame, 11, 28)}/>
        </div>
        <div style={{...panel(blue, 9), ...center, color: ink, padding: '8px 39px 14px', marginLeft: 355,
          borderRadius: 68, fontSize: 71, letterSpacing: '-0.05em', fontWeight: 950,
          transform: `rotate(6deg) scale(${pop(frame, 15)})`}}>
          {tag}
        </div>
      </div>
      <div style={{...center, marginTop: 152, marginBottom: 95, position: 'relative'}}>
        <Tokens values={tokens} frame={frame - 9} focus={scan === 1 ? focus : -1}/>
        <svg width="338" height="349" viewBox="0 0 338 349"
          style={{position: 'absolute', left: '50%', top: '50%', overflow: 'visible',
            transformOrigin: '124px 124px',
            transform: `translate(${x - 124}px, -124px) scale(${lens * pop(frame, 22)})`}}>
          <g stroke={ink} strokeWidth="10" strokeLinejoin="round">
            <path d="m188 206 26-24 96 98q18 19-3 38t-38-1Z" fill={mint}/>
            <circle cx="124" cy="124" r="110" fill="none" strokeWidth="32"/>
            <circle cx="124" cy="124" r="110" fill="none" strokeWidth="14" stroke={blue}/>
            <path d="M29 5 5-24 M-10 45l-34-10M71-17l-6-28" strokeLinecap="round"/>
          </g>
        </svg>
      </div>
    </div>
  );
}
