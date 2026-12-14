# Review pass 2: revised half-size render and automated checks

Date:
Short:

Only write PASS for a check that was actually run.

| Check | Command | Result | Number / note |
|---|---|---|---|
| Camera and contacts | `npm run check:template` | | |
| Flicker and pops (render WITHOUT captions first) | `python checkers/flaw_scan.py out/<video>.mp4 out/flaw --meta shorts/<n>/flaw_meta.json` | | |
| Collisions seen by the lens (only if the scene logs hits) | `checkers/hit_scan.py` with `cam_dump.cjs` | | |
| Loop: last 12 frames + first 6 frames look continuous | contact strip | | |
| Loudness: music about 20 LU under the voice | `audio/loudness.py` | | |

## What was fixed since pass 1
1.

## What still fails (with numbers)
-

## Decision
- [ ] Ready for Stop 4 (final video)
- [ ] One more round
