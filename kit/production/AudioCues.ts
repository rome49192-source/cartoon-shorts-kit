// KIT · AUDIO CUES: convert animation frame numbers into frame-accurate `cues.json` entries for `audio/sound.py`.
// Cue times always come from code (`frame / fps`), never typed by hand.

export interface FrameCue {
  /** Frame index at which the sound event triggers */
  frame: number;
  /** Space-separated library search words or library id for `audio/sfxlib.py` (e.g. "whoosh soft", "impact wood") */
  sfx?: string;
  /** Direct audio file path (relative to cues.json) instead of a library lookup */
  file?: string;
  /** Level relative to the voice in LU (default: -9; use ~-16 for footsteps/background) */
  gainDb?: number;
  /** Stereo pan: -1 left .. 1 right (default: 0) */
  pan?: number;
  /** Which matching library entry to pick when multiple match (default: 0) */
  seed?: number;
  /** Playback rate (<1 lower/longer, >1 higher/shorter) */
  rate?: number;
  /** Truncate sound after this many seconds (10 ms fade) */
  max?: number;
  /** Optional description for the production sheet (ignored by sound.py) */
  note?: string;
}

/** Exact JSON object schema read by `audio/sound.py` (`f`, `t`, `sfx` or `file`, `db`, optional `pan`/`seed`/`rate`/`max`). */
export interface TimedAudioCue {
  f: number;
  t: number;
  sfx?: string;
  file?: string;
  db: number;
  pan?: number;
  seed?: number;
  rate?: number;
  max?: number;
  note?: string;
}

/** Convert animation frame cues to sorted JSON-ready entries directly consumable by `audio/sound.py --cues`. */
export function cuesFromFrames(cues: FrameCue[], fps = 30): TimedAudioCue[] {
  return [...cues]
    .sort((a, b) => a.frame - b.frame)
    .map((c) => ({
      f: c.frame,
      t: Number((c.frame / fps).toFixed(3)),
      ...(c.sfx ? { sfx: c.sfx } : {}),
      ...(c.file ? { file: c.file } : {}),
      db: c.gainDb ?? -9,
      ...(c.pan !== undefined ? { pan: c.pan } : {}),
      ...(c.seed !== undefined ? { seed: c.seed } : {}),
      ...(c.rate !== undefined ? { rate: c.rate } : {}),
      ...(c.max !== undefined ? { max: c.max } : {}),
      ...(c.note ? { note: c.note } : {}),
    }));
}
