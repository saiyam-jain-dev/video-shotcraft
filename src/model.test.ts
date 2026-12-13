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
});
