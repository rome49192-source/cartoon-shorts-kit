// STARTER MULTI-SHOT TEMPLATE · ACTING: pure function of frame F (same frame in → same pose out).
import { local, DIM, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, faceChange, mix, mix3, ramp, talk } from "../../kit/character/motion";
import { NARRATOR, NARRATOR_SURPRISED } from "./cast";
import { BEATS, D_SCALE, m2D, OFFICE_MARK, STREET_MARK, STUDY_MARK, TIMELINE, WORDS } from "./layout";

export const HAND_R = 0.08 * D_SCALE;
const FREE_TOE = 0.45;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

function markForScene(scene: string): [number, number] {
  if (scene === "office") return OFFICE_MARK;
  if (scene === "street") return STREET_MARK;
  return STUDY_MARK;
}

export function narratorPose(F: number): Pose3 {
  const active = TIMELINE.shotAt(F);
  const markM = markForScene(active.shot.scene);
  const at: [number, number] = [m2D(markM[0]), m2D(markM[1])];
  const turn = active.shot.scene === "office" ? -0.15 : 0.08;
  const w = 1;

  const hips = local([at[0], 1.21, at[1]], turn, 0.09 * w, 0, 0);
  const floor: V3 = [at[0], 0.034, at[1]];
  const support = { p: local(floor, turn, 0.28 * w, 0, 0), heading: turn - 0.52 * w };
  const free = { p: local(floor, turn, -0.34 * w, FREE_TOE_LIFT, 0.2), heading: turn + 0.48 * w, toe: FREE_TOE };

  // Expressive gesture tied to spoken words
  const pointUp = ramp(F, BEATS.point, BEATS.point + 10) * (1 - ramp(F, BEATS.point + 38, BEATS.point + 52));
  const signUp = ramp(F, BEATS.signBeat, BEATS.signBeat + 10) * (1 - ramp(F, BEATS.signBeat + 30, BEATS.signBeat + 44));
  const finaleUp = ramp(F, BEATS.finale, BEATS.finale + 10);

  const restR: V3 = [0.54, 0.38, 0.14];
  const raisedR: V3 = [0.82, 1.26, 0.46];
  const handRLocal = mix3(restR, raisedR, Math.max(pointUp, signUp, finaleUp));

  const restL: V3 = [-0.54, 0.36, 0.12];
  const openL: V3 = [-0.78, 1.08, 0.38];
  const handLLocal = mix3(restL, openL, finaleUp);

  const spoken = talk(F, WORDS);
  const baseFace: Face = faceChange(NARRATOR.face, NARRATOR_SURPRISED, finaleUp * 0.7);
  const face: Face = {
    ...baseFace,
    blink: blinkAt(F, [36, 98, 166, 232, 304]),
    ...(spoken.talking ? { mouth: "talk", talk: spoken.mouth } : {}),
  };

  return {
    hips,
    turn,
    lean: [0.02 * Math.sin(F * 0.05), -0.02 + 0.04 * pointUp],
    bend: [0.02, 0],
    head: {
      turn: mix(0.08, -0.1, active.progress),
      tilt: 0.03 * Math.sin(F * 0.07),
      dy: spoken.talking ? 0.014 * Math.sin(F * 0.85) : 0,
    },
    footR: support,
    footL: free,
    kneePoleR: dl(turn, 0.85, 0, 0.45),
    kneePoleL: dl(turn, -0.25, 0, 1.0),
    handR: local(hips, turn, ...handRLocal),
    handL: local(hips, turn, ...handLLocal),
    elbowPoleR: dl(turn, 1.0, -0.2, -0.3),
    elbowPoleL: dl(turn, -1.0, -0.2, -0.3),
    face,
  };
}
