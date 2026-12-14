// KIT · PRODUCTION TIMELINE: pure-math multi-shot sequencing, camera presets, and word-anchored beats.
// No Three.js or browser imports: both Remotion scenes and Node checkers (checkCamera) import the SAME timeline.
import type { CamFrame, V3 } from "../../checkers/camera_check";
import type { Word } from "../character/motion";

export const DEFAULT_FPS = 30;

export type RawWordJson = {
  /** voice_prep.py key */ w?: string;
  /** Whisper / generic keys */ word?: string;
  text?: string;
  t?: string;
  /** voice_prep.py start/end in seconds */ a?: number;
  b?: number;
  /** Whisper / generic start/end in seconds */ start?: number;
  end?: number;
};

/** Convert voice_prep.py (`{w, a, b}`) or Whisper (`{word, start, end}`) JSON (seconds) into 30 fps `Word[]`. */
export function wordsFromJson(raw: RawWordJson[], fps = DEFAULT_FPS, offsetFrames = 0): Word[] {
  return raw
    .map((item) => {
      const t = (item.w ?? item.word ?? item.text ?? item.t ?? "").trim();
      const startSec = item.a ?? item.start ?? 0;
      const endSec = item.b ?? item.end ?? startSec;
      const f0 = Math.max(0, Math.round(startSec * fps) + offsetFrames);
      const f1 = Math.max(f0 + 1, Math.round(endSec * fps) + offsetFrames);
      return { t, f0, f1 };
    })
    .filter((w) => w.t.length > 0);
}

/** Find the start frame of the Nth occurrence (0-indexed) of a keyword in `words` (case-insensitive). */
export function frameOfWord(words: Word[], needle: string, occurrence = 0, fallback = 0): number {
  const clean = needle.toLowerCase().replace(/[^a-z0-9]/g, "");
  let seen = 0;
  for (const w of words) {
    const token = w.t.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (token === clean || token.includes(clean)) {
      if (seen === occurrence) return w.f0;
      seen++;
    }
  }
  return fallback;
}

/** Anchor named animation or SFX beats directly to spoken words. */
export function beatsFromWords<K extends string>(
  words: Word[],
  spec: Record<K, { word: string; occurrence?: number; offsetFrames?: number; fallback?: number }>
): Record<K, number> {
  const out = {} as Record<K, number>;
  (Object.keys(spec) as K[]).forEach((k) => {
    const s = spec[k];
    out[k] = Math.max(0, frameOfWord(words, s.word, s.occurrence ?? 0, s.fallback ?? 0) + (s.offsetFrames ?? 0));
  });
  return out;
}

export type TransitionKind = "cut" | "whip" | "crossfade";

export interface ShotDef {
  id: string;
  /** Inclusive start frame */
  f0: number;
  /** Exclusive end frame */
  f1: number;
  /** Named set/room identifier (e.g. "study", "office", "street", "courtroom", "ship") */
  scene: string;
  /** Pure camera function: receives local frame (0 .. duration-1), shot duration, and global frame */
  cam: (localF: number, duration: number, globalF: number) => CamFrame;
  /** Transition entering THIS shot from the previous shot (ignored on the first shot) */
  transition?: TransitionKind;
  /** Duration in frames for "whip" or "crossfade" transitions (default: 6 for whip, 8 for crossfade) */
  transitionFrames?: number;
}

export interface ActiveShot {
  shot: ShotDef;
  index: number;
  localF: number;
  duration: number;
  progress: number;
  /** 1 when fully inside the shot; 0..1 during crossfade-in */
  opacity: number;
}

export interface CompiledTimeline {
  shots: ShotDef[];
  totalFrames: number;
  /** Cut frames declared for `checkCamera({ cuts })` */
  cuts: number[];
  /** Whip-pan sweep ranges declared for `checkCamera({ sweeps })` */
  sweeps: { f0: number; f1: number }[];
  shotAt: (F: number) => ActiveShot;
  cameraAt: (F: number) => CamFrame;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Compile an ordered list of shots into a single pure timeline + camera function compatible with `checkCamera`. */
export function compileTimeline(shots: ShotDef[]): CompiledTimeline {
  if (shots.length === 0) throw new Error("compileTimeline requires at least one shot");
  const sorted = [...shots].sort((a, b) => a.f0 - b.f0);
  const totalFrames = Math.max(...sorted.map((s) => s.f1));
  const cuts: number[] = [];
  const sweeps: { f0: number; f1: number }[] = [];

  for (let i = 1; i < sorted.length; i++) {
    const s = sorted[i];
    const kind = s.transition ?? "cut";
    if (kind === "whip") {
      const span = Math.max(3, s.transitionFrames ?? 6);
      sweeps.push({ f0: Math.max(0, s.f0 - Math.floor(span / 2)), f1: s.f0 + Math.ceil(span / 2) });
    } else {
      cuts.push(s.f0);
    }
  }

  const shotAt = (F: number): ActiveShot => {
    const clampedF = Math.max(0, Math.min(totalFrames - 1, F));
    let idx = sorted.length - 1;
    for (let i = 0; i < sorted.length; i++) {
      if (clampedF >= sorted[i].f0 && clampedF < sorted[i].f1) {
        idx = i;
        break;
      }
    }
    const shot = sorted[idx];
    const duration = Math.max(1, shot.f1 - shot.f0);
    const localF = Math.max(0, Math.min(duration - 1, clampedF - shot.f0));
    const progress = duration <= 1 ? 0 : localF / (duration - 1);
    let opacity = 1;
    if (idx > 0 && shot.transition === "crossfade") {
      const span = Math.max(2, shot.transitionFrames ?? 8);
      opacity = smoothstep(localF / span);
    }
    return { shot, index: idx, localF, duration, progress, opacity };
  };

  const cameraAt = (F: number): CamFrame => {
    const active = shotAt(F);
    const current = active.shot.cam(active.localF, active.duration, F);

    // Smoothly blend camera across whip-pan boundaries so checkCamera sees a continuous sweep.
    for (let i = 1; i < sorted.length; i++) {
      const nextShot = sorted[i];
      if (nextShot.transition !== "whip") continue;
      const prevShot = sorted[i - 1];
      const span = Math.max(3, nextShot.transitionFrames ?? 6);
      const start = Math.max(prevShot.f0, nextShot.f0 - Math.floor(span / 2));
      const end = Math.min(nextShot.f1 - 1, nextShot.f0 + Math.ceil(span / 2));
      if (F >= start && F <= end && end > start) {
        const prevDur = Math.max(1, prevShot.f1 - prevShot.f0);
        const nextDur = Math.max(1, nextShot.f1 - nextShot.f0);
        const a = prevShot.cam(prevDur - 1, prevDur, start);
        const b = nextShot.cam(0, nextDur, end);
        const t = smoothstep((F - start) / (end - start));
        return {
          pos: lerp3(a.pos, b.pos, t),
          target: lerp3(a.target, b.target, t),
          fov: lerp(a.fov, b.fov, t),
          roll: lerp(a.roll ?? 0, b.roll ?? 0, t),
        };
      }
    }

    return current;
  };

  return { shots: sorted, totalFrames, cuts, sweeps, shotAt, cameraAt };
}

/** Reusable, always-moving camera presets tuned to pass `checkers/camera_check.ts` (never still, bounded roll/fov). */
export const camPresets = {
  /** Slow, steady push-in with subtle sideways arc to keep parallax alive. */
  pushIn: (o: { from: V3; to: V3; targetFrom: V3; targetTo?: V3; fovFrom?: number; fovTo?: number; arcX?: number; roll?: number }) =>
    (localF: number, duration: number): CamFrame => {
      const k = duration <= 1 ? 0 : localF / (duration - 1);
      const e = k * (1.15 - 0.15 * k);
      const pos = lerp3(o.from, o.to, e);
      pos[0] += (o.arcX ?? 0.18) * Math.sin(Math.PI * k);
      const target = lerp3(o.targetFrom, o.targetTo ?? o.targetFrom, e);
      return {
        pos,
        target,
        fov: lerp(o.fovFrom ?? 48, o.fovTo ?? 42, e),
        roll: (o.roll ?? 0.8) * Math.sin(Math.PI * k),
      };
    },

  /** Gentle horizontal orbit around a focal target (ideal for establishing or reaction beats). */
  orbitSlow: (o: { target: V3; radius: number; height: number; angleFrom: number; angleTo: number; fov?: number; roll?: number }) =>
    (localF: number, duration: number): CamFrame => {
      const k = duration <= 1 ? 0 : localF / (duration - 1);
      const ang = lerp(o.angleFrom, o.angleTo, k);
      const pos: V3 = [
        o.target[0] + Math.sin(ang) * o.radius,
        o.height + 0.06 * Math.sin(Math.PI * k),
        o.target[2] + Math.cos(ang) * o.radius,
      ];
      return {
        pos,
        target: [o.target[0], o.target[1], o.target[2]],
        fov: o.fov ?? 46,
        roll: (o.roll ?? 0.6) * Math.sin(Math.PI * k),
      };
    },

  /** Low hero angle rising gently toward the character's face for dramatic reveals or punchlines. */
  lowHero: (o: { target: V3; distance?: number; startY?: number; endY?: number; sideOffset?: number; fovFrom?: number; fovTo?: number }) =>
    (localF: number, duration: number): CamFrame => {
      const k = duration <= 1 ? 0 : localF / (duration - 1);
      const dist = lerp(o.distance ?? 2.3, (o.distance ?? 2.3) * 0.84, k);
      const pos: V3 = [
        o.target[0] + (o.sideOffset ?? 0.25) * (1 - 0.4 * k),
        lerp(o.startY ?? 0.65, o.endY ?? 1.05, k),
        o.target[2] + dist,
      ];
      return {
        pos,
        target: [o.target[0], lerp(o.target[1] - 0.08, o.target[1] + 0.05, k), o.target[2]],
        fov: lerp(o.fovFrom ?? 54, o.fovTo ?? 46, k),
        roll: -1.2 * Math.sin(Math.PI * k),
      };
    },
};
