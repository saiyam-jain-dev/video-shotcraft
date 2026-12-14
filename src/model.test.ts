import {describe, expect, it} from 'vitest';
import data from '../lesson.json';
import timing from './timings.json';
import {lesson, readTimeline} from './model';

describe('reel timeline', () => {
  it('covers 35 seconds with contiguous scenes and no truncated audio', () => {
    let end = 0;
    lesson.scenes.forEach(track => {
      expect(track.from).toBe(end);
      expect(track.durationInFrames).toBeGreaterThanOrEqual(track.audioFrames);
      expect(track.cues).toHaveLength(track.scene.narration.length);
      end += track.durationInFrames;
    });
    expect(end).toBe(35 * 30);
  });

  it('rejects a stale timing manifest', () => {
    const stale = structuredClone(timing);
    stale.scenes[0].durationInFrames++;
    expect(() => readTimeline(data, stale)).toThrow(/generate-audio/);
  });

  it('detects rewritten narration even when the number of captions stays the same', () => {
    const scenes = data.scenes.map((scene, i) => i === 0 ? {
      ...scene, narration: ['Updated.', ...scene.narration.slice(1)],
    } : scene);
    expect(() => readTimeline({...data, scenes}, timing)).toThrow(/generate-audio/);
  });

  it('requires new timing data when changing the voice', () => {
    expect(() => readTimeline({...data, voiceId: 'different'}, timing)).toThrow(/generate-audio/);
  });

  it('rejects an invalid pointer before rendering', () => {
    const scene = {
      type: 'array', title: 'Peek', label: 'Stack', subtitle: 'Tokens',
      values: ['a', 'b'], narration: ['Top element dekho.'],
      steps: [{cue: 0, pointers: {top: 2}, focus: 1, range: [0, 1], note: 'b', detail: 'Top'}],
    };
    const track = {narration: scene.narration, audio: 'audio/scene-01.mp3', audioFrames: 40, durationInFrames: 1050, cues: [0]};
    const read = () => readTimeline({...data, scenes: [scene]}, {voiceId: data.voiceId, fps: 30, scenes: [track]});
    expect(read).toThrow(/pointer outside array/);
    scene.steps[0].pointers.top = 1;
    expect(read().scenes).toHaveLength(1);
  });

  it('validates theme, steps, terminal, and screen scenes', () => {
    const scenes = [
      {
        type: 'steps',
        label: 'Pipeline',
        title: 'RAG Flow',
        narration: ['Step 1', 'Step 2'],
        items: [
          {cue: 0, badge: '01', title: 'Embed', detail: 'Convert text to vectors'},
          {cue: 1, badge: '02', title: 'Retrieve', detail: 'Fetch matching context'},
        ],
      },
      {
        type: 'terminal',
        label: 'CLI',
        title: 'Run Build',
        narration: ['Run command', 'Done'],
        blocks: [
          {cue: 0, kind: 'cmd', text: 'npm run build'},
          {cue: 1, kind: 'ok', text: 'Compiled in 1.2s'},
        ],
      },
      {
        type: 'screen',
        label: 'Demo',
        title: 'Live UI',
        src: 'clips/demo.mp4',
        kind: 'video',
        url: 'localhost:3000',
        narration: ['Full view', 'Zoom button'],
        steps: [
          {cue: 0, zoom: 1, panX: 50, panY: 50, note: 'Overview', detail: 'Dashboard opens'},
          {cue: 1, zoom: 1.8, panX: 72, panY: 34, pointer: {x: 72, y: 34}, note: 'Click Run', detail: 'Triggers workflow'},
        ],
      },
    ];
    const tracks = [
      {narration: scenes[0].narration, audio: 'audio/scene-01.mp3', audioFrames: 100, durationInFrames: 350, cues: [0, 45]},
      {narration: scenes[1].narration, audio: 'audio/scene-02.mp3', audioFrames: 100, durationInFrames: 350, cues: [0, 45]},
      {narration: scenes[2].narration, audio: 'audio/scene-03.mp3', audioFrames: 100, durationInFrames: 350, cues: [0, 45]},
    ];
    const parsed = readTimeline(
      {...data, theme: 'midnight', scenes},
      {voiceId: data.voiceId, fps: 30, scenes: tracks},
    );
    expect(parsed.theme).toBe('midnight');
    expect(parsed.scenes).toHaveLength(3);
  });

  it('validates cinematic theme and full-bleed cinematic clips', () => {
    const scene = {
      type: 'cinematic',
      label: 'Chapter 1',
      title: 'Story',
      narration: ['Shot 1', 'Shot 2'],
      clips: [
        {cue: 0, src: 'clips/talking.mp4', kind: 'video', zoomFrom: 1, zoomTo: 1.08, speaker: 'Narrator', embers: true},
        {cue: 1, src: 'clips/scene2.jpg', kind: 'image', zoomFrom: 1.04, zoomTo: 1.15, embers: true},
      ],
    };
    const track = {narration: scene.narration, audio: 'audio/scene-01.mp3', audioFrames: 200, durationInFrames: 1050, cues: [0, 80]};
    const parsed = readTimeline(
      {...data, theme: 'cinematic', scenes: [scene]},
      {voiceId: data.voiceId, fps: 30, scenes: [track]},
    );
    expect(parsed.theme).toBe('cinematic');
    expect(parsed.scenes).toHaveLength(1);
  });
});

