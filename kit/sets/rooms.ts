// KIT · SETS · ROOMS: reusable painted 3D indoor, office, street, and courtroom sets built with the kit's own
// Builder, paintedWood, paintedStone, paintedMetal, flatPaint, inkOutline, and mountLight.
// Every furniture surface uses the exact dimensions from `room_layouts.ts` so `checkers/contacts.ts` matches 1:1.
import * as THREE from "three";
import { Builder } from "../builder";
import { inkOutline } from "../ink";
import { mountLight, palette, contactShadow, type Light, type Palette } from "../light";
import { flatPaint, paintedMetal, paintedStone, paintedWood } from "../painted_wood";
import { COURTROOM_LAYOUT, OFFICE_LAYOUT, STUDY_LAYOUT, STREET_LAYOUT, type RoomKind } from "./room_layouts";

export interface BuiltRoom {
  kind: RoomKind;
  root: THREE.Group;
  palette: Palette;
  light: Light;
  /** Sky/backdrop colour for this room (applied when the room is activated) */
  background: THREE.Color;
  /** Key light direction vector [x, y, z] for `Env.light` in `buildCharacter` */
  keyDir: [number, number, number];
  /** Hex shadow colour & strength for `Env.shadow` in `buildCharacter` */
  shadow: string;
  shadowStrength: number;
  shadowLength: number;
  /** Toggle this room's geometry, lights, and scene background together (prevents multi-room light stacking). */
  setActive: (active: boolean, scene: THREE.Scene) => void;
}

function addRoomLighting(
  scene: THREE.Scene,
  gl: THREE.WebGLRenderer,
  kind: RoomKind
): { P: Palette; light: Light; background: THREE.Color; keyDir: [number, number, number]; shadow: string; shadowStrength: number; shadowLength: number } {
  if (kind === "study") {
    const P = palette("#f6efe2", "#6b7c93", "#e8a84a");
    const background = new THREE.Color("#d9e8f5");
    scene.background = background;
    const light = mountLight(scene, gl, P, {
      sun: [5.5, 8.0, 6.0],
      strength: 2.25,
      fill: 0.95,
      warm: "#fff0d6",
      skyCol: "#dce9f8",
      groundCol: "#7d634b",
    });
    const d = light.sunDir;
    return { P, light, background, keyDir: [d.x, d.y, d.z], shadow: "#29243d", shadowStrength: 0.42, shadowLength: 0.72 };
  }
  if (kind === "office") {
    const P = palette("#f4f6f8", "#5f7086", "#4aa3df");
    const background = new THREE.Color("#cfe4f7");
    scene.background = background;
    const light = mountLight(scene, gl, P, {
      sun: [-5.0, 9.0, 6.5],
      strength: 2.15,
      fill: 1.05,
      warm: "#fffaf0",
      skyCol: "#e6f1fc",
      groundCol: "#8a94a0",
    });
    const d = light.sunDir;
    return { P, light, background, keyDir: [d.x, d.y, d.z], shadow: "#242b47", shadowStrength: 0.36, shadowLength: 0.65 };
  }
  if (kind === "street") {
    const P = palette("#f8f3e8", "#5d7ea6", "#f2b84b");
    const background = new THREE.Color("#8ec5ee");
    scene.background = background;
    const light = mountLight(scene, gl, P, {
      sun: [7.5, 11.0, 6.0],
      strength: 2.55,
      fill: 0.92,
      warm: "#fff4dd",
      skyCol: "#9fd0f5",
      groundCol: "#6d747c",
    });
    const d = light.sunDir;
    return { P, light, background, keyDir: [d.x, d.y, d.z], shadow: "#212b4d", shadowStrength: 0.46, shadowLength: 0.85 };
  }
  // courtroom
  const P = palette("#f4eadb", "#647284", "#d99b43");
  const background = new THREE.Color("#d5e2ee");
  scene.background = background;
  const light = mountLight(scene, gl, P, {
    sun: [4.0, 9.5, 5.5],
    strength: 2.3,
    fill: 0.92,
    warm: "#fff1d8",
    skyCol: "#dbe6f2",
    groundCol: "#705642",
  });
  const d = light.sunDir;
  return { P, light, background, keyDir: [d.x, d.y, d.z], shadow: "#262138", shadowStrength: 0.44, shadowLength: 0.72 };
}

/** 1. STUDY / LIBRARY ROOM: warm timber floor, cream plaster walls, window, desk, chair, bookshelf with books, rug, desk lamp. */
export function buildStudyRoom(scene: THREE.Scene, gl: THREE.WebGLRenderer): BuiltRoom {
  const L = STUDY_LAYOUT;
  const { P, light, background, keyDir, shadow, shadowStrength, shadowLength } = addRoomLighting(scene, gl, "study");
  const root = new THREE.Group();
  root.name = "set_study";

  const floorMat = paintedWood({ base: "#9b6b43", seam: "#4b2e19", width: 0.18, seed: 11, rough: 0.74 });
  const deskWood = paintedWood({ base: "#7b4b2a", seam: "#3b2010", width: 0.24, seed: 23, rough: 0.62 });
  const trimWood = paintedWood({ base: "#5f391f", seam: "#2d180b", width: 0.28, seed: 31, rough: 0.66 });
  const wallMat = flatPaint("#efe3ce", 0.86);
  const rugMat = flatPaint("#a73e34", 0.92);
  const rugTrim = flatPaint("#e4b455", 0.88);
  const brass = paintedMetal("#d5a648", { rough: 0.36, metal: 0.55 });
  const lampShade = flatPaint("#3f7a58", 0.55);
  const skyGlow = new THREE.MeshBasicMaterial({ color: "#b9e0fa" });

  const B = new Builder();
  // Floor & walls
  B.box(L.width, 0.12, L.depth, floorMat, 0, -0.06, 0, 0);
  B.box(L.width, L.height, 0.16, wallMat, 0, L.height / 2, L.backWallZ - 0.08, 0);
  B.box(0.16, L.height, L.depth, wallMat, L.leftWallX - 0.08, L.height / 2, 0, 0);
  B.box(0.16, L.height, L.depth, wallMat, L.rightWallX + 0.08, L.height / 2, 0, 0);
  // Baseboards
  B.box(L.width, 0.16, 0.05, trimWood, 0, 0.08, L.backWallZ + 0.025, 0.01);
  B.box(0.05, 0.16, L.depth, trimWood, L.leftWallX + 0.025, 0.08, 0, 0.01);
  // Rug (kept at 0.008 m above floor, thick enough to never z-fight)
  B.box(2.8, 0.016, 2.0, rugMat, 0, 0.008, 0.25, 0.004);
  B.box(2.5, 0.018, 1.72, rugTrim, 0, 0.009, 0.25, 0.004);
  B.box(2.34, 0.02, 1.56, rugMat, 0, 0.01, 0.25, 0.004);

  // Back window on the right side
  const wx = 1.45, wy = 1.65, wz = L.backWallZ + 0.04;
  B.box(1.55, 1.45, 0.06, skyGlow, wx, wy, wz - 0.01, 0);
  B.box(1.7, 0.1, 0.12, trimWood, wx, wy + 0.72, wz + 0.02, 0.015);
  B.box(1.74, 0.1, 0.16, trimWood, wx, wy - 0.72, wz + 0.04, 0.015);
  B.box(0.1, 1.45, 0.12, trimWood, wx - 0.8, wy, wz + 0.02, 0.015);
  B.box(0.1, 1.45, 0.12, trimWood, wx + 0.8, wy, wz + 0.02, 0.015);
  B.box(0.06, 1.4, 0.08, trimWood, wx, wy, wz + 0.03, 0.01);
  B.box(1.55, 0.06, 0.08, trimWood, wx, wy, wz + 0.03, 0.01);

  // Desk (exact top at L.desk.y1 = 0.76 m)
  const D = L.desk;
  B.box(D.w, 0.07, D.d, deskWood, D.x, D.y1 - 0.035, D.z, 0.02);
  const legH = D.y1 - 0.07;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      B.box(0.09, legH, 0.09, trimWood, D.x + sx * (D.w / 2 - 0.1), legH / 2, D.z + sz * (D.d / 2 - 0.1), 0.015);
    }
  }
  B.box(D.w - 0.28, 0.42, 0.05, deskWood, D.x, 0.36, D.z + D.d / 2 - 0.14, 0.01);

  // Banker's desk lamp on desk right corner
  B.cyl(0.1, 0.03, brass, D.x + 0.56, D.y1 + 0.015, D.z - 0.14);
  B.cyl(0.022, 0.32, brass, D.x + 0.56, D.y1 + 0.18, D.z - 0.14);
  B.box(0.24, 0.12, 0.15, lampShade, D.x + 0.56, D.y1 + 0.36, D.z - 0.12, 0.03);

  // Bookshelf with colorful books
  const S = L.bookshelf;
  B.box(S.w, S.y1, 0.05, trimWood, S.x, S.y1 / 2, S.z - S.d / 2 + 0.025, 0.01);
  B.box(0.06, S.y1, S.d, trimWood, S.x - S.w / 2 + 0.03, S.y1 / 2, S.z, 0.01);
  B.box(0.06, S.y1, S.d, trimWood, S.x + S.w / 2 - 0.03, S.y1 / 2, S.z, 0.01);
  const bookColors = ["#c44536", "#2f6690", "#d4a038", "#3a7d5c", "#7f4f8c", "#d6723b"].map((c) => flatPaint(c, 0.72));
  for (let row = 0; row < 5; row++) {
    const sy = 0.14 + row * 0.46;
    B.box(S.w, 0.05, S.d, deskWood, S.x, sy, S.z, 0.01);
    if (row < 4) {
      for (let b = 0; b < 9; b++) {
        const bh = 0.24 + ((row * 7 + b * 3) % 4) * 0.03;
        const bx = S.x - S.w / 2 + 0.16 + b * 0.145;
        B.box(0.11, bh, 0.24, bookColors[(row * 5 + b) % bookColors.length], bx, sy + 0.025 + bh / 2, S.z + 0.02, 0.012);
      }
    }
  }
  B.box(S.w + 0.08, 0.08, S.d + 0.06, trimWood, S.x, S.y1, S.z + 0.02, 0.015);

  const built = B.done(true);
  inkOutline(built, { width: 0.008 });
  root.add(built);
  contactShadow(root, D.x, 0.003, D.z, D.w * 0.56, D.d * 0.62, 0.42, P);
  scene.add(root);

  const setActive = (active: boolean, sc: THREE.Scene) => {
    root.visible = active;
    light.sun.visible = active;
    light.sky.visible = active;
    if (active) sc.background = background;
  };
  return { kind: "study", root, palette: P, light, background, keyDir, shadow, shadowStrength, shadowLength, setActive };
}

/** 2. MODERN OFFICE ROOM: clean floor, accent wall, wide daylight window, work desk, monitor, whiteboard, potted plant. */
export function buildOfficeRoom(scene: THREE.Scene, gl: THREE.WebGLRenderer): BuiltRoom {
  const L = OFFICE_LAYOUT;
  const { P, light, background, keyDir, shadow, shadowStrength, shadowLength } = addRoomLighting(scene, gl, "office");
  const root = new THREE.Group();
  root.name = "set_office";

  const floorMat = paintedWood({ base: "#c8a982", seam: "#8e714f", width: 0.16, seed: 41, rough: 0.72 });
  const wallMat = flatPaint("#eef2f6", 0.84);
  const accentWall = flatPaint("#355c7d", 0.82);
  const deskTop = paintedWood({ base: "#dfcaa6", seam: "#a8916d", width: 0.24, seed: 47, rough: 0.58 });
  const metal = paintedMetal("#434e5c", { rough: 0.42, metal: 0.55 });
  const boardWhite = flatPaint("#fbfdff", 0.35);
  const screenMat = flatPaint("#223447", 0.28);
  const potMat = flatPaint("#c96b43", 0.78);
  const leafMat = flatPaint("#428c52", 0.68);
  const skyGlow = new THREE.MeshBasicMaterial({ color: "#c4e5ff" });

  const B = new Builder();
  B.box(L.width, 0.12, L.depth, floorMat, 0, -0.06, 0, 0);
  B.box(L.width, L.height, 0.16, wallMat, 0, L.height / 2, L.backWallZ - 0.08, 0);
  B.box(0.16, L.height, L.depth, accentWall, L.leftWallX - 0.08, L.height / 2, 0, 0);
  B.box(0.16, L.height, L.depth, wallMat, L.rightWallX + 0.08, L.height / 2, 0, 0);

  // Whiteboard on back wall
  const W = L.whiteboard;
  B.box(W.w + 0.1, W.y1 - W.y0 + 0.1, 0.06, metal, W.x, (W.y0 + W.y1) / 2, W.z, 0.015);
  B.box(W.w, W.y1 - W.y0, 0.07, boardWhite, W.x, (W.y0 + W.y1) / 2, W.z + 0.01, 0.01);
  // Wide window on right wall
  B.box(0.06, 1.5, 2.4, skyGlow, L.rightWallX - 0.01, 1.65, -0.4, 0);

  // Office desk (exact top at L.desk.y1 = 0.75 m)
  const D = L.desk;
  B.box(D.w, 0.06, D.d, deskTop, D.x, D.y1 - 0.03, D.z, 0.018);
  for (const sx of [-1, 1]) {
    B.box(0.07, D.y1 - 0.06, D.d - 0.14, metal, D.x + sx * (D.w / 2 - 0.1), (D.y1 - 0.06) / 2, D.z, 0.015);
  }
  // Monitor on desk
  B.box(0.24, 0.025, 0.18, metal, D.x - 0.32, D.y1 + 0.012, D.z - 0.12, 0.008);
  B.box(0.06, 0.18, 0.05, metal, D.x - 0.32, D.y1 + 0.1, D.z - 0.14, 0.008);
  B.box(0.64, 0.38, 0.04, metal, D.x - 0.32, D.y1 + 0.32, D.z - 0.12, 0.014);
  B.box(0.58, 0.32, 0.045, screenMat, D.x - 0.32, D.y1 + 0.32, D.z - 0.115, 0.006);

  // Potted plant in back-left corner
  const px = -2.35, pz = -2.05;
  B.cyl(0.2, 0.38, potMat, px, 0.19, pz, [0, 0, 0], 14, 0.25);
  B.ball(0.28, leafMat, px, 0.56, pz, [1.0, 1.25, 1.0]);
  B.ball(0.22, leafMat, px + 0.18, 0.68, pz + 0.08, [1.0, 1.15, 1.0]);
  B.ball(0.2, leafMat, px - 0.16, 0.62, pz - 0.06, [1.0, 1.15, 1.0]);

  const built = B.done(true);
  inkOutline(built, { width: 0.008 });
  root.add(built);
  contactShadow(root, D.x, 0.003, D.z, D.w * 0.55, D.d * 0.6, 0.35, P);
  scene.add(root);

  const setActive = (active: boolean, sc: THREE.Scene) => {
    root.visible = active;
    light.sun.visible = active;
    light.sky.visible = active;
    if (active) sc.background = background;
  };
  return { kind: "office", root, palette: P, light, background, keyDir, shadow, shadowStrength, shadowLength, setActive };
}

/** 3. CITY STREET CORNER: sidewalk, curb, asphalt road, colorful storefront with awning, bench, streetlamp. */
export function buildStreetCorner(scene: THREE.Scene, gl: THREE.WebGLRenderer): BuiltRoom {
  const L = STREET_LAYOUT;
  const { P, light, background, keyDir, shadow, shadowStrength, shadowLength } = addRoomLighting(scene, gl, "street");
  const root = new THREE.Group();
  root.name = "set_street";

  const sidewalk = paintedStone({ base: "#cfc9be", cracks: 8, seed: 52, rough: 0.86 });
  const road = paintedStone({ base: "#4d545e", cracks: 6, seed: 58, rough: 0.9 });
  const brickA = flatPaint("#c96b52", 0.85);
  const brickB = flatPaint("#e6c78c", 0.85);
  const awningA = flatPaint("#d14836", 0.72);
  const awningB = flatPaint("#f8f3e6", 0.72);
  const benchWood = paintedWood({ base: "#8b5a34", seam: "#452814", width: 0.22, seed: 61, rough: 0.72 });
  const iron = paintedMetal("#353c45", { rough: 0.48, metal: 0.6 });
  const glass = flatPaint("#8ec4df", 0.25);
  const lampGlow = new THREE.MeshBasicMaterial({ color: "#fff4c2" });

  const B = new Builder();
  // Sidewalk & road
  B.box(14, 0.22, 4.6, sidewalk, 0, -0.11, -0.85, 0.02);
  B.box(14, 0.2, 6.0, road, 0, L.roadY - 0.1, 4.45, 0);
  // Yellow road dashes
  const stripe = flatPaint("#f2c14e", 0.7);
  for (let i = -2; i <= 2; i++) B.box(1.3, 0.015, 0.16, stripe, i * 2.5, L.roadY + 0.008, 3.1, 0);

  // Two stylized storefronts behind the sidewalk
  B.box(4.8, 4.6, 1.4, brickA, -2.2, 2.3, L.facadeZ - 0.7, 0.03);
  B.box(4.8, 4.6, 1.4, brickB, 2.6, 2.3, L.facadeZ - 0.7, 0.03);
  // Shop windows & striped awning
  B.box(2.8, 1.65, 0.1, glass, -2.2, 1.18, L.facadeZ + 0.02, 0.02);
  B.box(2.4, 1.65, 0.1, glass, 2.4, 1.18, L.facadeZ + 0.02, 0.02);
  for (let s = 0; s < 6; s++) {
    B.box(0.5, 0.14, 0.95, s % 2 === 0 ? awningA : awningB, -3.45 + s * 0.5, 2.18, L.facadeZ + 0.45, 0.02, [0.24, 0, 0]);
  }

  // Park bench (exact seat top at L.bench.y1 = 0.46 m)
  const BN = L.bench;
  B.box(BN.w, 0.07, BN.d, benchWood, BN.x, BN.y1 - 0.035, BN.z, 0.02);
  B.box(BN.w, 0.42, 0.06, benchWood, BN.x, BN.y1 + 0.28, BN.z - BN.d / 2 + 0.05, 0.02, [-0.14, 0, 0]);
  for (const sx of [-1, 1]) {
    B.box(0.08, BN.y1 - 0.04, BN.d - 0.08, iron, BN.x + sx * (BN.w / 2 - 0.14), (BN.y1 - 0.04) / 2, BN.z, 0.015);
  }

  // Streetlamp at curb
  const LP = L.lamp;
  B.cyl(0.14, 0.45, iron, LP.x, 0.225, LP.z, [0, 0, 0], 12, 0.1);
  B.cyl(0.06, 3.2, iron, LP.x, 1.9, LP.z, [0, 0, 0], 12, 0.045);
  B.ball(0.22, lampGlow, LP.x, 3.65, LP.z);

  const built = B.done(true);
  inkOutline(built, { width: 0.01 });
  root.add(built);
  contactShadow(root, BN.x, 0.003, BN.z, BN.w * 0.56, BN.d * 0.65, 0.45, P);
  scene.add(root);

  const setActive = (active: boolean, sc: THREE.Scene) => {
    root.visible = active;
    light.sun.visible = active;
    light.sky.visible = active;
    if (active) sc.background = background;
  };
  return { kind: "street", root, palette: P, light, background, keyDir, shadow, shadowStrength, shadowLength, setActive };
}

/** 4. COURTROOM / STAGE HALL: dark wood paneling, judge's bench/podium, wooden railing, columns. */
export function buildCourtroomStage(scene: THREE.Scene, gl: THREE.WebGLRenderer): BuiltRoom {
  const L = COURTROOM_LAYOUT;
  const { P, light, background, keyDir, shadow, shadowStrength, shadowLength } = addRoomLighting(scene, gl, "courtroom");
  const root = new THREE.Group();
  root.name = "set_courtroom";

  const floorMat = paintedWood({ base: "#8c5c36", seam: "#462a14", width: 0.18, seed: 71, rough: 0.72 });
  const darkWood = paintedWood({ base: "#623920", seam: "#2c160a", width: 0.22, seed: 77, rough: 0.62 });
  const trimWood = paintedWood({ base: "#7a4a2b", seam: "#381e0e", width: 0.24, seed: 83, rough: 0.64 });
  const wallMat = flatPaint("#eadec8", 0.84);
  const brass = paintedMetal("#d9a94b", { rough: 0.38, metal: 0.55 });
  const carpet = flatPaint("#8a2f2a", 0.9);

  const B = new Builder();
  B.box(L.width, 0.12, L.depth, floorMat, 0, -0.06, 0, 0);
  B.box(L.width, L.height, 0.16, wallMat, 0, L.height / 2, L.backWallZ - 0.08, 0);
  // Lower wood wainscot paneling
  B.box(L.width, 1.35, 0.08, darkWood, 0, 0.675, L.backWallZ + 0.04, 0.015);
  B.box(L.width, 0.09, 0.12, trimWood, 0, 1.38, L.backWallZ + 0.05, 0.015);
  // Decorative columns
  for (const cx of [-2.4, 2.4]) {
    B.cyl(0.22, L.height - 0.2, trimWood, cx, L.height / 2, L.backWallZ + 0.22, [0, 0, 0], 14);
    B.box(0.56, 0.16, 0.56, darkWood, cx, 0.08, L.backWallZ + 0.22, 0.02);
  }
  // Center carpet runner
  B.box(1.9, 0.016, 3.6, carpet, 0, 0.008, 0.9, 0.004);

  // Judge's bench / main podium (exact top at L.podium.y1 = 1.08 m)
  const PD = L.podium;
  B.box(PD.w, PD.y1 - 0.06, PD.d, darkWood, PD.x, (PD.y1 - 0.06) / 2, PD.z, 0.025);
  B.box(PD.w + 0.14, 0.08, PD.d + 0.14, trimWood, PD.x, PD.y1 - 0.04, PD.z, 0.02);
  // Brass seal emblem on front of bench
  B.cyl(0.22, 0.04, brass, PD.x, 0.62, PD.z + PD.d / 2 + 0.02, [Math.PI / 2, 0, 0], 16);

  // Low wooden bar railing on left and right
  for (const side of [-1, 1]) {
    B.box(2.1, 0.08, 0.1, trimWood, side * 2.15, 0.78, L.railZ, 0.015);
    for (let p = 0; p < 4; p++) {
      B.box(0.08, 0.78, 0.08, darkWood, side * (1.2 + p * 0.62), 0.39, L.railZ, 0.012);
    }
  }

  const built = B.done(true);
  inkOutline(built, { width: 0.008 });
  root.add(built);
  contactShadow(root, PD.x, 0.003, PD.z, PD.w * 0.55, PD.d * 0.6, 0.44, P);
  scene.add(root);

  const setActive = (active: boolean, sc: THREE.Scene) => {
    root.visible = active;
    light.sun.visible = active;
    light.sky.visible = active;
    if (active) sc.background = background;
  };
  return { kind: "courtroom", root, palette: P, light, background, keyDir, shadow, shadowStrength, shadowLength, setActive };
}

/** Factory to build any of the 4 built-in room/street sets by name. */
export function buildRoom(kind: RoomKind, scene: THREE.Scene, gl: THREE.WebGLRenderer): BuiltRoom {
  switch (kind) {
    case "study":
      return buildStudyRoom(scene, gl);
    case "office":
      return buildOfficeRoom(scene, gl);
    case "street":
      return buildStreetCorner(scene, gl);
    case "courtroom":
      return buildCourtroomStage(scene, gl);
  }
}
