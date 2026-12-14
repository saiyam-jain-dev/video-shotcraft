import {blue, center, ease, Heading, ink, mint, mono, panel, pop} from '../design';
import type {SceneProps} from '../model';

export function CompareCardsScene({scene, frame, cues}: SceneProps<'compare'>) {
  const shift = 220 * (1 - ease(frame, cues[scene.revealAt] - 12, cues[scene.revealAt] + 4));
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 50}}>
      <div style={{marginBottom: 27}}><Heading title={scene.title} frame={frame}/></div>
      {scene.cards.map((card, i) => {
        const age = frame - (i === 0 ? 0 : cues[scene.revealAt]);
        const enter = pop(age, 0, 21);
        return (
          <div key={i} style={{...panel(i === 0 ? blue : mint), color: ink, padding: '38px 47px 44px',
            opacity: i === 0 ? 1 : ease(age, 0, 6),
            transform: `translateY(${i ? 0 : shift}px) translateX(${(1 - enter) * (i ? 100 : -90)}px) rotate(${(i ? 1 : -1) * enter}deg)`}}>
            <div style={{...center, justifyContent: 'space-between', fontFamily: mono,
              fontSize: 33, textTransform: 'uppercase', letterSpacing: 1}}>
              {card.label}
              <div style={{...center, gap: 8}}>
                {[0, 1].map(k => (
                  <div key={k} style={{width: 39, height: 22, border: `4px solid ${ink}`,
                    background: k <= i ? ink : 'transparent'}}/>
                ))}
              </div>
            </div>
            <div style={{fontSize: Math.min(94, 1430 / card.method.length), fontWeight: 1000,
              lineHeight: 1.12, letterSpacing: '-0.065em', margin: '11px 0 6px'}}>{card.method}</div>
            <div style={{fontSize: 42, fontWeight: 690, letterSpacing: '-0.03em'}}>{card.detail}</div>
            <div style={{display: 'flex', gap: 27, marginTop: 37}}>
              {[['Time', card.time], ['Space', card.space]].map(([label, value], j) => (
                <div key={label} style={{...panel('white', 6), ...center, gap: 23,
                  borderWidth: 5, borderRadius: 18, padding: '13px 24px',
                  transform: `scale(${pop(age, 5 + j * 3)})`}}>
                  <span style={{fontSize: 34}}>{label}</span>
                  <span style={{fontFamily: mono, fontSize: Math.min(44, 370 / value.length)}}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
