import {blue, center, ease, Heading, ink, mono, panel, yellow} from '../design';
import type {SceneProps} from '../model';

const keywords = /\b(public|class|void|int|while|if|else|return|new|String|Integer|HashMap|put|get|\d+)\b/g;

function JavaLine({line}: {line: string}) {
  return line.split(keywords).map((part, i) => (
    <span key={i} style={{color: i % 2 === 0 ? ink : /^\d/.test(part) ? '#993617' : '#2647bc'}}>
      {part}
    </span>
  ));
}

export function CodeBoardScene({scene, frame, cue, cues}: SceneProps<'code'>) {
  const {lines, highlights} = scene;
  const lineHeight = Math.min(74, 798 / lines.length);
  const fontSize = Math.min(44, lineHeight * 0.76, 1310 / Math.max(...lines.map(l => l.length)));
  return (
    <div>
      <Heading frame={frame} title={scene.title}/>
      <div style={{...panel('white'), color: ink, marginTop: 77, overflow: 'hidden'}}>
        <div style={{...center, justifyContent: 'space-between', padding: '19px 31px',
          borderBottom: `6px solid ${ink}`, fontFamily: mono, background: blue, fontSize: 36}}>
          {scene.file}
          <svg width="93" height="36" viewBox="0 0 93 36">
            <path d="M3 33h86" stroke={ink} strokeWidth="5"/>
            <rect x="19" y="5" width="63" height="24" rx="5" fill="white" stroke={ink} strokeWidth="5"/>
            <rect x="60" y="5" width="22" height="24" rx="4" fill={yellow} stroke={ink} strokeWidth="5"/>
          </svg>
        </div>
        <div style={{padding: '25px 0 30px', fontFamily: mono, fontWeight: 700, fontSize}}>
          {lines.map((code, i) => {
            const order = highlights[cue].indexOf(i + 1);
            const reveal = ease(frame - cues[cue] - order * 4, 0, 9);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', height: lineHeight,
                position: 'relative', whiteSpace: 'pre', opacity: 0.28 + 0.72 * ease(frame - i, 0, 8)}}>
                {order >= 0 && <div style={{position: 'absolute', inset: '1px 0', background: yellow,
                  borderLeft: `10px solid ${ink}`, transformOrigin: 'left', transform: `scaleX(${reveal})`}}/>}
                <span style={{position: 'relative', textAlign: 'right', width: 63, marginRight: 31,
                  fontSize: 29, color: order >= 0 ? ink : '#6c6b73'}}>{i + 1}</span>
                <div style={{position: 'relative'}}><JavaLine line={code}/></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
