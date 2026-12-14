import '@fontsource-variable/dm-sans';
import '@fontsource/jetbrains-mono/latin-700.css';
import {AbsoluteFill, Composition, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThemeProvider, center, ease, getTheme, mono, panel, useTheme} from './design';
import {FPS, FRAMES, lesson} from './model';
import {HookScene} from './scenes/HookScene';
import {CodeBoardScene} from './scenes/CodeBoardScene';
import {ArrayBlocksScene} from './scenes/ArrayBlocksScene';
import {CompareCardsScene} from './scenes/CompareCardsScene';
import {StepsScene} from './scenes/StepsScene';
import {TerminalScene} from './scenes/TerminalScene';
import {ScreenDemoScene} from './scenes/ScreenDemoScene';
import {CinematicScene} from './scenes/CinematicScene';
import {OutroScene} from './scenes/OutroScene';

function Chapter({index}: {index: number}) {
  const frame = useCurrentFrame();
  const t = useTheme();
  const {scene, cues, durationInFrames} = lesson.scenes[index];
  const cue = cues.filter(at => at <= frame).length - 1;
  const props = {cue, cues, frame};
  const content = () => {
    switch (scene.type) {
      case 'hook': return <HookScene {...props} scene={scene} />;
      case 'array': return <ArrayBlocksScene {...props} scene={scene} />;
      case 'code': return <CodeBoardScene {...props} scene={scene} />;
      case 'compare': return <CompareCardsScene {...props} scene={scene} />;
      case 'steps': return <StepsScene {...props} scene={scene} />;
      case 'terminal': return <TerminalScene {...props} scene={scene} />;
      case 'screen': return <ScreenDemoScene {...props} scene={scene} />;
      case 'cinematic': return <CinematicScene {...props} scene={scene} />;
      case 'outro': return <OutroScene {...props} scene={scene} />;
    }
  };
  const exit = index === lesson.scenes.length - 1 ? 0 :
    ease(frame, durationInFrames - 8, durationInFrames);
  const {caption} = scene.narration[cue];
  const isFullBleed = scene.type === 'cinematic';
  return (
    <>
      {isFullBleed ? (
        content()
      ) : (
        <div style={{position: 'absolute', left: 75, right: 75, top: 310, bottom: 475,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          transform: `translateY(${32 * (1 - ease(frame, -2, 10)) - 32 * exit}px) scale(${1 - 0.025 * exit})`,
          opacity: 1 - exit * 0.8}}>
          {content()}
        </div>
      )}
      <div style={{position: 'absolute', right: 75, top: 156, fontSize: 34, fontFamily: mono,
        textTransform: 'uppercase', letterSpacing: 1.5,
        textShadow: isFullBleed ? '0 2px 12px rgba(0,0,0,0.85)' : 'none'}}>
        {scene.label}
      </div>
      <div style={{...center, position: 'absolute', left: 74, right: 74, top: 1510, minHeight: 190,
        padding: '22px 34px', gap: 36, borderRadius: 32, background: t.captionBg, color: t.captionFg,
        border: t.id === 'midnight' || t.id === 'terminal' || t.id === 'cinematic' ? `4px solid ${t.ink}` : 'none'}}>
        <div style={{...center, gap: 7}}>
          {[23, 50, 77, 39, 20].map((h, i) => (
            <div key={i} style={{background: t.primary, width: 8, borderRadius: 5,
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
  const t = getTheme(lesson.theme);
  const isSamyak = lesson.handle.toLowerCase().includes('samyak');
  return (
    <ThemeProvider value={t}>
      <AbsoluteFill style={{backgroundColor: t.bg, color: t.ink,
        backgroundImage: `radial-gradient(${t.dot} 2.7px, transparent 3px)`, backgroundSize: '38px 38px',
        fontFamily: '"DM Sans Variable", sans-serif', fontWeight: 850}}>
        {lesson.scenes.map(({scene, from, durationInFrames, audio}, i) => (
          <Sequence key={i} name={scene.label} from={from} durationInFrames={durationInFrames}>
            <Html5Audio src={staticFile(audio)} />
            <Chapter index={i} />
          </Sequence>
        ))}
        <div style={{position: 'absolute', top: 84, left: 75, right: 75, display: 'flex', gap: 12, zIndex: 10}}>
          {lesson.scenes.map(({from, durationInFrames}, i) => (
            <div key={i} style={{flex: 1, height: 22, border: `4px solid ${t.ink}`,
              backgroundColor: t.surface, borderRadius: 12, overflow: 'hidden'}}>
              <div style={{height: '100%', backgroundColor: [t.primary, t.secondary, t.accent][i % 3],
                width: `${Math.min(100, Math.max(0, (frame - from + 1) / durationInFrames * 100))}%`}}/>
            </div>
          ))}
        </div>
        <div style={{...center, position: 'absolute', top: 141, left: 75, gap: 20, zIndex: 10}}>
          <div style={{...panel(isSamyak ? t.accent : t.primary, 5, t.ink), ...center, width: 88, height: 72, borderRadius: 15}}>
            {isSamyak ? (
              <svg width="52" height="52" viewBox="0 0 64 64">
                <path d="M32 6 38 24 56 30 38 36 32 54 26 36 8 30 26 24Z"
                  fill={t.primary} stroke="#17171b" strokeWidth="5" strokeLinejoin="round"/>
                <circle cx="50" cy="14" r="5" fill={t.secondary} stroke="#17171b" strokeWidth="4"/>
              </svg>
            ) : (
              <svg width="61" height="42" viewBox="0 0 61 42">
                <path d="M14 9 3 21l11 12m33-24 11 12-11 12M36 4 25 38" fill="none"
                  stroke="#17171b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 2,
            textShadow: t.id === 'cinematic' ? '0 2px 12px rgba(0,0,0,0.85)' : 'none'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span style={{fontSize: 42, letterSpacing: '-0.04em', fontWeight: 950}}>{lesson.series}</span>
              <span style={{fontFamily: mono, fontSize: 30}}>#{lesson.episode}</span>
            </div>
            <span style={{fontFamily: mono, fontSize: 25, fontWeight: 700, color: t.handleFg}}>
              {lesson.handle}
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export function Root() {
  return <Composition id="Main" component={Main} fps={FPS} width={1080} height={1920}
    durationInFrames={FRAMES} />;
}
