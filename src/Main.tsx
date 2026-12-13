import '@fontsource-variable/dm-sans';
import '@fontsource/jetbrains-mono/latin-700.css';
import {AbsoluteFill, Composition, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {blue, center, cream, ease, ink, mint, mono, panel, yellow} from './design';
import {FPS, FRAMES, lesson} from './model';
import {HookScene} from './scenes/HookScene';
import {CodeBoardScene} from './scenes/CodeBoardScene';
import {ArrayBlocksScene} from './scenes/ArrayBlocksScene';
import {CompareCardsScene} from './scenes/CompareCardsScene';
import {OutroScene} from './scenes/OutroScene';

function Chapter({index}: {index: number}) {
  const frame = useCurrentFrame();
  const {scene, cues, durationInFrames} = lesson.scenes[index];
  const cue = cues.filter(at => at <= frame).length - 1;
  const props = {cue, cues, frame};
  const content = () => {
    switch (scene.type) {
      case 'hook': return <HookScene {...props} scene={scene} />;
      case 'array': return <ArrayBlocksScene {...props} scene={scene} />;
      case 'code': return <CodeBoardScene {...props} scene={scene} />;
      case 'compare': return <CompareCardsScene {...props} scene={scene} />;
      case 'outro': return <OutroScene {...props} scene={scene} />;
    }
  };
  const exit = index === lesson.scenes.length - 1 ? 0 :
    ease(frame, durationInFrames - 8, durationInFrames);
  const {caption} = scene.narration[cue];
  return (
    <>
      <div style={{position: 'absolute', right: 75, top: 156, fontSize: 34, fontFamily: mono,
        textTransform: 'uppercase', letterSpacing: 1.5}}>
        {scene.label}
      </div>
      <div style={{position: 'absolute', left: 75, right: 75, top: 310, bottom: 475,
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        transform: `translateY(${32 * (1 - ease(frame, -2, 10)) - 32 * exit}px) scale(${1 - 0.025 * exit})`,
        opacity: 1 - exit * 0.8}}>
        {content()}
      </div>
      <div style={{...center, position: 'absolute', left: 74, right: 74, top: 1510, minHeight: 190,
        padding: '22px 34px', gap: 36, borderRadius: 32, background: ink, color: 'white'}}>
        <div style={{...center, gap: 7}}>
          {[23, 50, 77, 39, 20].map((h, i) => (
            <div key={i} style={{background: yellow, width: 8, borderRadius: 5,
              height: h * (0.72 + 0.28 * Math.cos(frame * 0.36 + i))}}/>
          ))}
        </div>
        <div style={{flex: 1, textAlign: 'center', lineHeight: 1.14, textWrap: 'balance',
          fontSize: Math.min(71, 2550 / caption.length), fontWeight: 790, letterSpacing: '-0.035em',
          transform: `translateY(${8 * (1 - ease(frame - cues[cue], -1, 5))}px)`}}>
          {caption}
        </div>
      </div>
    </>
  );
}

export function Main() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: cream, color: ink,
      backgroundImage: 'radial-gradient(#d6cbb6 2.7px, transparent 3px)', backgroundSize: '38px 38px',
      fontFamily: '"DM Sans Variable", sans-serif', fontWeight: 850}}>
      <div style={{position: 'absolute', top: 84, left: 75, right: 75, display: 'flex', gap: 12}}>
        {lesson.scenes.map(({from, durationInFrames}, i) => (
          <div key={i} style={{flex: 1, height: 22, border: `4px solid ${ink}`,
            backgroundColor: 'white', borderRadius: 12, overflow: 'hidden'}}>
            <div style={{height: '100%', backgroundColor: [yellow, mint, blue][i % 3],
              width: `${Math.min(100, Math.max(0, (frame - from + 1) / durationInFrames * 100))}%`}}/>
          </div>
        ))}
      </div>
      <div style={{...center, position: 'absolute', top: 141, left: 75, gap: 23}}>
        <div style={{...panel(yellow, 5), ...center, width: 88, height: 72, borderRadius: 15}}>
          <svg width="61" height="42" viewBox="0 0 61 42">
            <path d="M14 9 3 21l11 12m33-24 11 12-11 12M36 4 25 38" fill="none"
              stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <span style={{fontSize: 45, letterSpacing: '-0.04em', fontWeight: 950}}>{lesson.series}</span>
        <span style={{fontFamily: mono, fontSize: 32}}>#{lesson.episode}</span>
      </div>
      {lesson.scenes.map(({scene, from, durationInFrames, audio}, i) => (
        <Sequence key={i} name={scene.label} from={from} durationInFrames={durationInFrames}>
          <Html5Audio src={staticFile(audio)} />
          <Chapter index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

export function Root() {
  return <Composition id="Main" component={Main} fps={FPS} width={1080} height={1920}
    durationInFrames={FRAMES} />;
}
