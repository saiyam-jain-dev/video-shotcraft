import {interpolate} from 'remotion';
import {blue, center, column, ease, Heading, ink, mint, mono, panel, pop, yellow} from '../design';
import type {SceneProps} from '../model';

export function ArrayBlocksScene({scene, frame, cue, cues}: SceneProps<'array'>) {
  const {steps, values} = scene;
  const active = steps.filter(s => s.cue <= cue).length - 1;
  const current = steps[active];
  const previous = steps[Math.max(0, active - 1)];
  const age = frame - cues[current.cue];
  const move = ease(age, 0, 14);
  const pitch = Math.min(164, 930 / values.length);
  const width = pitch - 14;
  const pointers = Object.entries(current.pointers);
  return (
    <div style={{...column, alignItems: 'stretch'}}>
      <Heading title={scene.title} frame={frame}/>
      <div style={{marginTop: 58, fontSize: 36, fontFamily: mono, textTransform: 'uppercase',
        letterSpacing: 2}}>{scene.subtitle}</div>
      <div style={{...center, position: 'relative', alignSelf: 'center', margin: '216px 0 102px'}}>
        {values.map((value, i) => {
          const faded = (range: number[]) => i < range[0] || i > range[1] ? 0.32 : 1;
          const focused = current.focus === i;
          const fill = focused ? (current.success ? mint : yellow) : 'white';
          return (
            <div key={i} style={{...column, width: pitch, gap: 23,
              opacity: interpolate(move, [0, 1], [faded(previous.range), faded(current.range)]),
              transform: `translateY(${(1 - pop(frame, i * 2)) * 45}px)`}}>
              <div style={{...center, ...panel(fill, 7), color: ink, borderRadius: 19, width, height: 141,
                fontSize: width * Math.min(0.55, 1.2 / value.length), fontFamily: mono,
                transform: `scale(${focused ? 1 + 0.07 * Math.sin(move * Math.PI) : 1})`}}>
                {value}
              </div>
              <span style={{fontSize: 44, fontFamily: mono}}>{i}</span>
            </div>
          );
        })}
        {pointers.map(([name, index], i) => {
          const position = interpolate(move, [0, 1], [previous.pointers[name] ?? index, index]);
          const peers = pointers.filter(([, p]) => p === index);
          const rank = peers.findIndex(([key]) => key === name);
          const offset = (rank - (peers.length - 1) / 2) * 119;
          return (
            <div key={name} style={{...column, position: 'absolute', bottom: '100%',
              left: (position + 0.5) * pitch, transformOrigin: 'bottom center',
              transform: `translateX(-50%) scale(${pop(frame, 5 + i * 2)})`}}>
              <div style={{...panel([mint, yellow, blue][i % 3], 5), color: ink, borderRadius: 16,
                padding: '2px 10px', fontFamily: mono, fontSize: Math.min(44, (pitch - 40) / (0.6 * name.length)),
                transform: `translateX(${offset}px)`}}>{name}</div>
              <svg width="60" height="93" viewBox="0 0 60 93" style={{overflow: 'visible'}}>
                <path d={`M${30 + offset} 5 L30 74 M13 55l17 19 17-19`}
                  stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              </svg>
            </div>
          );
        })}
      </div>
      <div style={{...panel(current.success ? mint : blue), ...column, color: ink, padding: '42px 20px', gap: 12,
        transform: `translateY(${14 * (1 - pop(age))}px)`}}>
        <span style={{fontSize: Math.min(78, 1300 / current.note.length), fontFamily: mono}}>
          {current.note}
        </span>
        <span style={{fontSize: 50, letterSpacing: '-0.035em'}}>{current.detail}</span>
      </div>
    </div>
  );
}
