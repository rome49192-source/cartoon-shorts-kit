// STARTER MULTI-SHOT TEMPLATE · LAYOUT: plain numbers, word timings, 3-shot timeline, and audio cues.
// Copy `shorts/_template/` to `shorts/<your-name>/` to start any new multi-shot vertical Short.
import { compileTimeline, camPresets, beatsFromWords } from "../../kit/production/timeline";
import { cuesFromFrames } from "../../kit/production/AudioCues";
import { ROOM_LAYOUTS } from "../../kit/sets/room_layouts";
import type { Word } from "../../kit/character/motion";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// Replace with `wordsFromJson(wordsJson)` after running `python audio/voice_prep.py`
export const WORDS: Word[] = [
  { t: "He", f0: 6, f1: 14 }, { t: "found", f0: 14, f1: 24 }, { t: "a", f0: 24, f1: 28 }, { t: "hidden", f0: 28, f1: 42 }, { t: "rule", f0: 42, f1: 56 },
  { t: "nobody", f0: 60, f1: 76 }, { t: "bothered", f0: 76, f1: 92 }, { t: "to", f0: 92, f1: 98 }, { t: "read.", f0: 98, f1: 114 },
  { t: "So", f0: 124, f1: 132 }, { t: "he", f0: 132, f1: 140 }, { t: "walked", f0: 140, f1: 154 }, { t: "right", f0: 154, f1: 164 }, { t: "into", f0: 164, f1: 174 }, { t: "the", f0: 174, f1: 180 }, { t: "office,", f0: 180, f1: 198 },
  { t: "signed", f0: 204, f1: 218 }, { t: "one", f0: 218, f1: 228 }, { t: "paper,", f0: 228, f1: 244 },
  { t: "and", f0: 252, f1: 260 }, { t: "changed", f0: 260, f1: 278 }, { t: "the", f0: 278, f1: 284 }, { t: "whole", f0: 284, f1: 298 }, { t: "street!", f0: 298, f1: 320 },
];

export const BEATS = beatsFromWords(WORDS, {
  point: { word: "hidden", offsetFrames: -4, fallback: 24 },
  officeCut: { word: "So", offsetFrames: -4, fallback: 120 },
  signBeat: { word: "signed", offsetFrames: -4, fallback: 200 },
  streetCut: { word: "and", offsetFrames: -4, fallback: 248 },
  finale: { word: "street", offsetFrames: -6, fallback: 292 },
});

export const STUDY_MARK = ROOM_LAYOUTS.study.marks.host;
export const OFFICE_MARK = ROOM_LAYOUTS.office.marks.host;
export const STREET_MARK = ROOM_LAYOUTS.street.marks.host;

export const TIMELINE = compileTimeline([
  {
    id: "shot1_study_hook",
    f0: 0,
    f1: 120,
    scene: "study",
    cam: camPresets.pushIn({
      from: [0.55, 1.38, 3.15],
      to: [0.35, 1.32, 2.35],
      targetFrom: [STUDY_MARK[0], 1.15, STUDY_MARK[1]],
      targetTo: [STUDY_MARK[0], 1.24, STUDY_MARK[1]],
      fovFrom: 48,
      fovTo: 42,
      arcX: 0.16,
    }),
  },
  {
    id: "shot2_office_turn",
    f0: 120,
    f1: 248,
    scene: "office",
    transition: "cut",
    cam: camPresets.orbitSlow({
      target: [OFFICE_MARK[0], 1.2, OFFICE_MARK[1]],
      radius: 2.55,
      height: 1.38,
      angleFrom: -0.58,
      angleTo: -0.14,
      fov: 45,
    }),
  },
  {
    id: "shot3_street_payoff",
    f0: 248,
    f1: 360,
    scene: "street",
    transition: "cut",
    cam: camPresets.lowHero({
      target: [STREET_MARK[0], 1.22, STREET_MARK[1]],
      distance: 2.35,
      startY: 0.85,
      endY: 1.18,
      sideOffset: 0.95,
      fovFrom: 52,
      fovTo: 44,
    }),
  },
]);

export const FRAMES = TIMELINE.totalFrames;

export const AUDIO_CUES = cuesFromFrames(
  [
    { frame: 0, sfx: "whoosh soft", gainDb: -10, note: "frame-0 hook accent" },
    { frame: BEATS.point, sfx: "whoosh soft", gainDb: -8, note: "narrator points on hook" },
    { frame: 120, sfx: "impact pop", gainDb: -10, note: "cut to office" },
    { frame: BEATS.signBeat, sfx: "paper snap", gainDb: -6, note: "signing beat" },
    { frame: 248, sfx: "impact pop", gainDb: -10, note: "cut to street" },
  ],
  FPS
);
