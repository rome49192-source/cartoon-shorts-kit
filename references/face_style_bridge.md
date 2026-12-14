# Face-style bridge: supplied Roman reference → this Remotion kit

The supplied `cartoon-short-kit.zip` uses a Canvas-based character renderer in `engine/roman.js` (`drawReferenceFace`). The target face language is compact, solid-black D/half-moon eyes, short expressive brows, and a clean mouth.

The supplied project `cartoon-shorts-kit-main.zip` is a different runtime: React + Remotion + Three.js, with face data in `kit/character/skeleton.ts` and drawing in `kit/character/paint.ts`. Its equivalent is `Face.eyes = "moon"`, drawn by `drawFace()`. Copying `roman.js` into this runtime would not connect it to the skeleton, materials, animation, or Remotion renderer, so it is intentionally not imported.

## Applied changes

- The pirate deckhand's resting face now uses `eyes: "moon"` rather than outlined `O` eyes.
- The half-moon is compact and solid black, with a restrained lid value, subtle brows, and a smaller smile.
- The captain already used `moon` eyes and retains his story-specific teeth mouth and moustache.
- Expressive alternatives (`O`, `arc`, `chevron`, `big`, etc.) remain available for intentional story reactions; they are not removed from the engine.

## Face consistency rules for new shorts

1. Use `moon` as the default resting eye style.
2. Keep the eye centres roughly 0.27–0.29 D apart; avoid white eye fill or highlights for the standard face.
3. Keep brows short and restrained; change their angle/height for emotion rather than adding extra facial detail.
4. Use one clear mouth shape per acting beat; use `talk()` and word timings for speech.
5. Reserve `O`, `big`, `ring`, scars, patches and special marks for explicit story beats.
6. Inspect a lineup at 540x960 before a full render; check that all characters share the same face language while retaining distinct hair, hats, clothes and expressions.

## Compatibility boundary

The first kit's `rooms.js`, `main.js`, `roman.js`, 75 outfit presets and 3D hand-prop APIs are not drop-in dependencies of this Remotion kit. The second kit's own room/world builder, `Style3`, `Pose3`, `Face`, and contact checks remain authoritative. Only the face design principles above are ported here.
