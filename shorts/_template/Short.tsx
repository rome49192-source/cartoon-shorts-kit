// STARTER MULTI-SHOT TEMPLATE · SCENE: switches built-in 3D rooms per shot, runs the character and captions.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { addSkeletonOverlay, skeletonDebugDefault } from "../../kit/character/debug";
import { Captions } from "../../kit/production/Captions";
import { buildRoom, type BuiltRoom } from "../../kit/sets/rooms";
import type { RoomKind } from "../../kit/sets/room_layouts";
import { narratorPose } from "./acting";
import { NARRATOR } from "./cast";
import { D_SCALE, HEIGHT, TIMELINE, WIDTH, WORDS } from "./layout";

export type TemplateShortProps = {
  skeleton?: boolean;
  /** Set to false for `checkers/flaw_scan.py` or multi-language master renders */
  captions?: boolean;
};

const Inner: React.FC<{ skeleton: boolean }> = ({ skeleton }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const active = TIMELINE.shotAt(F);
  const sceneKind = active.shot.scene as RoomKind;

  const rooms = useMemo(() => {
    const map: Record<RoomKind, BuiltRoom> = {
      study: buildRoom("study", scene, gl),
      office: buildRoom("office", scene, gl),
      street: buildRoom("street", scene, gl),
      courtroom: buildRoom("courtroom", scene, gl),
    };
    return map;
  }, [scene, gl]);

  const charsGroup = useMemo(() => {
    const g = new THREE.Group();
    g.scale.setScalar(D_SCALE);
    scene.add(g);
    return g;
  }, [scene]);

  // Activate only the active shot's 3D room, lights, and background
  (Object.keys(rooms) as RoomKind[]).forEach((k) => {
    rooms[k].setActive(k === sceneKind, scene);
  });
  const room = rooms[sceneKind];

  // Camera from compiled timeline
  const c = TIMELINE.cameraAt(F);
  const cp = new THREE.Vector3(...c.pos);
  const tp = new THREE.Vector3(...c.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(c.roll ?? 0));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.fov = c.fov;
  cam.near = 0.05;
  cam.far = 200;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  room.light.follow(tp, 5);

  const camD = charsGroup.worldToLocal(cam.position.clone());
  const env: Env = {
    cam: [camD.x, camD.y, camD.z],
    light: room.keyDir,
    shadow: room.shadow,
    shadowStrength: room.shadowStrength,
    shadowLength: room.shadowLength,
  };

  useLayoutEffect(() => {
    const g = buildCharacter(narratorPose(F), NARRATOR.style, env);
    if (skeleton) addSkeletonOverlay(g);
    charsGroup.add(g);
    invalidate();
    return () => {
      charsGroup.remove(g);
      disposeCharacter(g);
    };
  });

  return null;
};

export const TemplateShort: React.FC<TemplateShortProps> = ({ skeleton = skeletonDebugDefault(), captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      shadows
      dpr={[1, 1]}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0 }}
      camera={{ fov: 48, near: 0.05, far: 200 }}
    >
      <Inner skeleton={skeleton} />
    </ThreeCanvas>
    <Captions words={WORDS} enabled={captions} />
  </AbsoluteFill>
);
