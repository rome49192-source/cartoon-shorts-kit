# Changelog

## 1.3 (2026-12-14)
Filled in the core production layer, indoor/street 3D sets, and multi-shot starter template while keeping all v1.2 face-bridge and review standards intact.

- **Multi-shot Production Layer (`kit/production/`):**
  - `timeline.ts`: pure-math multi-shot sequencer (`compileTimeline`), Whisper/`voice_prep.py` `words.json` frame converter (`wordsFromJson`), word-anchored beat helpers (`beatsFromWords`), and non-still camera presets (`camPresets.pushIn`, `orbitSlow`, `lowHero`) compatible directly with `checkers/camera_check.ts`.
  - `Captions.tsx`: reusable Remotion word-by-word Shorts subtitle overlay with automatic 2–4 word chunking, Shorts safe-zone positioning, active-word highlight, and `enabled={false}` toggle for `flaw_scan.py`.
  - `AudioCues.ts`: frame-accurate sound cue generator (`cuesFromFrames`) for `audio/sound.py`.
- **Built-in 3D Room & Street Sets (`kit/sets/`):**
  - `room_layouts.ts`: plain-number room/furniture dimensions shared by 3D builders and `checkers/contacts.ts`.
  - `rooms.ts`: four painted 3D sets built with the kit's own `Builder`, `paintedWood`, `paintedStone`, `inkOutline`, and `mountLight` — `buildStudyRoom`, `buildOfficeRoom`, `buildStreetCorner`, and `buildCourtroomStage`.
- **Multi-shot Starter Template (`shorts/_template/`):**
  - Ready-to-copy 3-shot vertical Short (`study` → `office` → `street`) wired to `TIMELINE`, `Captions`, `buildRoom`, v1.2 `eyes: "moon"` face standard, `checks.ts`, `flaw_meta.json`, and `RULES.md`.
- **Scripts:** added `studio:template`, `still:template`, `render:template`, `render:template:clean`, and `check:template` to `package.json`.
- **Review templates & cleanup:** added `shorts/_template/REVIEW-v1.md` and `REVIEW-v2.md`; removed compiled `__pycache__/*.pyc` files.
- **Audit & integration fixes (v1.3 verified):**
  - Fixed 11 TypeScript errors across `kit/sets/rooms.ts` (`paintedWood` `width` option & hex `shadow` string), `shorts/_template/cast.ts` (valid `Style3` layers + `Hair` object), and `shorts/_template/Short.tsx`.
  - Added `BuiltRoom.setActive(active, scene)` so switching rooms toggles each room's lights and `scene.background` cleanly instead of stacking 4 light rigs.
  - Fixed `shorts/_template/layout.ts` camera angles across cuts and per-shot contact checks in `shorts/_template/checks.ts` so `npm run check:template` passes all camera and contact checks.
  - Aligned `kit/production/timeline.ts` (`wordsFromJson`) with `audio/voice_prep.py`'s `{w, a, b}` output (while keeping Whisper `{word, start, end}` support), aligned `kit/production/AudioCues.ts` with `audio/sound.py`'s `{f, t, sfx, db}` schema (with a frame-0 cue), and fixed `shorts/_template/flaw_meta.json` to match `checkers/flaw_scan.py`'s `shots`/`planned` format.
  - Validation: `npm ci`, `npm run typecheck` (0 errors), `npm run check` (`PASS`), `npm run check:template` (`PASS`), Remotion bundling of both `shorts/_template` and `examples/pirate_ship` (`PASS`), Python syntax & CLI integration tests for `sfxlib.py`, `sound.py`, `loudness.py`, `flaw_scan.py`, and `hit_scan.py` (`PASS`).

## 1.2 (2026-12-14)
Align the example's default faces with the supplied Roman face reference, without mixing incompatible rendering engines.

- **Deckhand default face:** replaced outlined round `O` eyes with compact solid-black half-moon eyes, restrained brows and a smaller smile.
- **Face-style bridge:** documented how the first kit's `drawReferenceFace` look maps to this kit's `Face` / `drawFace` API, and which renderer-specific systems must not be copied across.
- **Production review:** updated the workflow to require two documented review passes before delivery.
- Special expression types remain available for intentional story moments; no working character, room, checker or audio modules were deleted.
- Validation: ZIP integrity and Python syntax checks passed. TypeScript typecheck could not run because dependencies could not be installed in this environment.

## 1.1 (2026-12-13)
Fixes reported by a viewer of the demo video. Thank you.

- **Contact checker no longer passes when nothing is checked.** An empty spec, or a check whose frame span is empty, now FAILS.
- **A floating foot now FAILS.** A foot declared planted must be on the ground for the whole span (or at least `minOnGround` of it, for walks). Before, a foot that never touched the ground passed, because only the frames on the ground were measured. The report now also prints the highest lift.
- **The head is checked too.** The example measures each character as two capsules, torso and head; the head is wider than the torso (head radius + ink ring), so a head that pokes into something is caught. New helper `airTo(surface, center, r)` for a head near a seat back, a beam or a door frame.
- **The stricter checker found a real flaw in the example:** the captain's relaxed foot hovered up to 2.9 cm above the deck. The free foot now rests exactly on its toe, and the check measures the toe tip.
- **Docs now say what the shadows really are:** soft blob contact shadows, not silhouette shadows.
- **README "Honest limits"** now lists what is not in the kit: no production layer (shot list, transitions, beats, captions), no interiors, city or crowd sets.

## 1.0 (2026-12-12)
First release.
