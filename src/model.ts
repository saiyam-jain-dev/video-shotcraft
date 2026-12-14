import {z} from 'zod';
import data from '../lesson.json';
import timing from './timings.json';

export const FPS = 30;
export const FRAMES = 35 * FPS;
const text = z.string().trim().min(1);
const index = z.int().nonnegative();
const pct = z.number().min(0).max(100);
const tokens = z.array(text.max(5)).min(1).max(9);
const phrase = z.union([
  text.transform(value => ({caption: value, speech: value})),
  z.object({caption: text, speech: text}),
]);
const common = z.object({
  label: text,
  title: text,
  narration: z.array(phrase).min(1),
});
const card = z.object({label: text, method: text, time: text, space: text, detail: text});

const scene = z.discriminatedUnion('type', [
  common.extend({type: z.literal('hook'), keyword: text, tag: text, tokens, focus: index}),
  common.extend({
    type: z.literal('code'),
    file: text,
    lines: z.array(z.string()).min(1).max(15),
    highlights: z.array(z.array(z.int().positive()).min(1)),
  }),
  common.extend({
    type: z.literal('array'),
    subtitle: text,
    values: tokens,
    steps: z.array(z.object({
      cue: index,
      pointers: z.record(text, index),
      focus: index,
      range: z.tuple([index, index]),
      note: text,
      detail: text,
      success: z.boolean().optional(),
    })).min(1),
  }),
  common.extend({type: z.literal('compare'), cards: z.tuple([card, card]), revealAt: index}),
  common.extend({
    type: z.literal('steps'),
    subtitle: text.optional(),
    items: z.array(z.object({
      cue: index,
      badge: text,
      title: text,
      detail: text,
    })).min(2).max(5),
  }),
  common.extend({
    type: z.literal('terminal'),
    shell: text.optional(),
    blocks: z.array(z.object({
      cue: index,
      kind: z.enum(['cmd', 'out', 'ok', 'warn']).default('cmd'),
      text,
    })).min(1).max(7),
  }),
  common.extend({
    type: z.literal('screen'),
    src: text,
    kind: z.enum(['video', 'image']).default('video'),
    url: text.optional(),
    startFrom: index.optional(),
    muted: z.boolean().optional(),
    steps: z.array(z.object({
      cue: index,
      zoom: z.number().min(1).max(3).default(1),
      panX: pct.default(50),
      panY: pct.default(50),
      pointer: z.object({x: pct, y: pct}).optional(),
      note: text,
      detail: text,
    })).min(1),
  }),
  common.extend({
    type: z.literal('cinematic'),
    clips: z.array(z.object({
      cue: index,
      src: text,
      kind: z.enum(['video', 'image']).default('video'),
      zoomFrom: z.number().min(1).max(2).default(1),
      zoomTo: z.number().min(1).max(2).default(1.12),
      panX: pct.default(50),
      panY: pct.default(42),
      speaker: text.optional(),
      embers: z.boolean().default(true),
      startFrom: index.optional(),
      muted: z.boolean().optional(),
    })).min(1),
  }),
  common.extend({type: z.literal('outro'), tokens, prompt: text, cta: text}),
]);

export type Scene = z.infer<typeof scene>;
export type SceneProps<T extends Scene['type']> = {
  scene: Extract<Scene, {type: T}>;
  cue: number;
  cues: number[];
  frame: number;
};

const themeId = z.enum(['cream', 'midnight', 'slate', 'terminal', 'cinematic']);

const lessonSchema = z.object({
  voiceId: text,
  speed: z.number().positive().optional(),
  theme: themeId.optional(),
  series: text,
  episode: text,
  handle: text,
  scenes: z.array(scene).min(1),
});

const timingsSchema = z.object({
  voiceId: text,
  fps: z.literal(FPS),
  scenes: z.array(z.object({
    audio: z.string().regex(/^audio\/scene-\d+\.mp3$/),
    durationInFrames: z.int().positive(),
    audioFrames: z.int().positive(),
    cues: z.array(index).min(1),
    narration: z.array(phrase).min(1),
  })),
});

export function readTimeline(content: unknown, manifest: unknown) {
  const lesson = lessonSchema.parse(content);
  const {voiceId, scenes: tracks} = timingsSchema.parse(manifest);
  const stale = 'Timings do not match the lesson. Run python scripts/generate-audio.py.';
  if (voiceId !== lesson.voiceId || lesson.scenes.length !== tracks.length) throw new Error(stale);
  let start = 0;
  const scenes = lesson.scenes.map((s, i) => {
    const track = tracks[i];
    const {cues, audioFrames, durationInFrames} = track;
    if (track.narration.length !== s.narration.length ||
        s.narration.some(({caption, speech}, j) => track.narration[j].caption !== caption ||
          track.narration[j].speech !== speech) ||
        cues.length !== s.narration.length || cues[0] !== 0 || audioFrames > durationInFrames ||
        cues.some((n, j) => n >= audioFrames || (j > 0 && n <= cues[j - 1]))) {
      throw new Error(stale);
    }
    const check = (ok: boolean, reason: string) => {
      if (!ok) throw new Error(`Scene ${i + 1} (${s.type}): ${reason}`);
    };
    if (s.type === 'hook') check(s.focus < s.tokens.length, 'focus outside tokens');
    if (s.type === 'compare') check(s.revealAt < cues.length, 'invalid revealAt cue');
    if (s.type === 'code') {
      check(s.highlights.length === cues.length, 'provide one highlight group per caption');
      check(s.highlights.flat().every(n => n <= s.lines.length), 'invalid line number');
    }
    if (s.type === 'array') {
      s.steps.forEach(({cue, range: [lo, hi], focus, pointers}, j) => {
        check(cue < cues.length && (j === 0 ? cue === 0 : cue > s.steps[j - 1].cue),
          'step cues must start at zero and increase');
        check(lo <= focus && focus <= hi && hi < s.values.length, 'invalid focus or range');
        check(Object.values(pointers).every(n => n < s.values.length), 'pointer outside array');
      });
    }
    if (s.type === 'steps') {
      s.items.forEach(({cue}, j) => {
        check(cue < cues.length && (j === 0 ? cue === 0 : cue >= s.items[j - 1].cue),
          'step item cues must start at zero and be non-decreasing');
      });
    }
    if (s.type === 'terminal') {
      s.blocks.forEach(({cue}, j) => {
        check(cue < cues.length && (j === 0 ? cue === 0 : cue >= s.blocks[j - 1].cue),
          'terminal block cues must start at zero and be non-decreasing');
      });
    }
    if (s.type === 'screen') {
      s.steps.forEach(({cue}, j) => {
        check(cue < cues.length && (j === 0 ? cue === 0 : cue > s.steps[j - 1].cue),
          'screen step cues must start at zero and increase');
      });
    }
    if (s.type === 'cinematic') {
      s.clips.forEach(({cue}, j) => {
        check(cue < cues.length && (j === 0 ? cue === 0 : cue > s.clips[j - 1].cue),
          'cinematic clip cues must start at zero and increase');
      });
    }
    const from = start;
    start += durationInFrames;
    return {scene: s, from, ...track};
  });
  if (start !== FRAMES) throw new Error(stale);
  return {...lesson, scenes};
}

export const lesson = readTimeline(data, timing);
