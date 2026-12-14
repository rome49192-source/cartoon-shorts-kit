// STARTER MULTI-SHOT TEMPLATE · CHECKS WITHOUT RENDERING
// Run via: `npm run check:template`
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, type P3 } from "../../checkers/contacts";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { D_SCALE, FRAMES, HEIGHT, TIMELINE } from "./layout";
import { narratorPose } from "./acting";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

const joints = (pose: Pose3, F: number) => {
  const c = TIMELINE.cameraAt(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};

const ANKLE = 0.034 * D_SCALE;

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: TIMELINE.cameraAt,
  cuts: TIMELINE.cuts,
  sweeps: TIMELINE.sweeps,
});

const con = checkContacts({
  frames: FRAMES,
  touches: TIMELINE.shots.map((s) => ({
    name: `narrator left toe on floor (${s.id})`,
    from: s.f0,
    to: s.f1 - 1,
    point: (F: number) => m(joints(narratorPose(F), F).toeL),
    surface: plane(ANKLE),
    maxGap: 0.01,
  })),
  feet: TIMELINE.shots.map((s) => ({
    name: `narrator right foot planted (${s.id})`,
    from: s.f0,
    to: s.f1 - 1,
    foot: (F: number) => m(narratorPose(F).footR.p),
    ground: ANKLE,
  })),
});

console.log("=== CAMERA ===");
console.log(cam.lines.join("\n"));
console.log("\n=== CONTACTS ===");
console.log(con.lines.join("\n"));
const pass = cam.pass && con.pass;
console.log(`\nRESULT: ${pass ? "PASS" : "FAIL"}`);
process.exit(pass ? 0 : 1);
