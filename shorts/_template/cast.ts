// STARTER MULTI-SHOT TEMPLATE · CAST: follows the v1.2 Roman reference face standard (`eyes: "moon"`).
import type { Face } from "../../kit/character/skeleton";
import type { Style3 } from "../../kit/character/build";

export interface CastMember {
  id: string;
  style: Style3;
  face: Face;
}

export const NARRATOR: CastMember = {
  id: "narrator",
  style: {
    stripeA: "#2E6F9E",
    stripeB: "#F5ECE4",
    bandana: "#C95B3C",
    dots: "#F7EFE6",
    skin: "#F4C29F",
    skinShade: [0.86, 0.78, 0.9],
    width: 1.0,
    clothes: [
      { t: "plain", color: "#C95B3C" },
      { t: "open", s0: 0.44, s1: 1.28, a0: 0.14, a1: 0.34, inner: "#2E6F9E" },
      { t: "band", s0: 0.28, s1: 0.42, color: "#2A1E17" },
    ],
    hat: null,
    hair: { color: "#362318", theta: 0.92, amp: 0.04, spikes: 7 },
  },
  face: {
    eyes: "moon",
    lid: 0.78,
    mouth: "smile",
    mouthScale: 0.92,
    brows: { ang: 0.03, height: 0 },
    eyesY: 0.02,
  },
};

export const NARRATOR_SURPRISED: Face = {
  ...NARRATOR.face,
  lid: 0.92,
  mouth: "o",
  mouthScale: 0.85,
  brows: { ang: -0.08, height: 0.06 },
};
