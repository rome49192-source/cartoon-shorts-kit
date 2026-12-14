// KIT · SETS · ROOM LAYOUTS: plain-number dimensions (metres) for all built-in indoor, street, and stage sets.
// No Three.js imports: both the 3D room builders (`rooms.ts`) and contact checkers (`checks.ts`) read these SAME numbers.

export type RoomKind = "study" | "office" | "street" | "courtroom";

export interface BoxBounds {
  x: number;
  z: number;
  w: number;
  d: number;
  y0: number;
  y1: number;
}

export const STUDY_LAYOUT = {
  floorY: 0,
  width: 6.4,
  depth: 5.6,
  height: 3.2,
  backWallZ: -2.6,
  leftWallX: -3.2,
  rightWallX: 3.2,
  desk: { x: 0.0, z: -0.95, w: 1.7, d: 0.85, y0: 0, y1: 0.76 } as BoxBounds,
  bookshelf: { x: -2.15, z: -2.25, w: 1.5, d: 0.42, y0: 0, y1: 2.35 } as BoxBounds,
  chair: { x: 0.0, z: -1.55, w: 0.56, d: 0.56, y0: 0, y1: 0.46 } as BoxBounds,
  /** Standing marks in metres [x, z] with safe clearance from desk & walls */
  marks: {
    host: [0.0, 0.25] as [number, number],
    deskSide: [1.25, -0.55] as [number, number],
    guest: [-1.15, 0.35] as [number, number],
  },
};

export const OFFICE_LAYOUT = {
  floorY: 0,
  width: 7.0,
  depth: 6.0,
  height: 3.1,
  backWallZ: -2.8,
  leftWallX: -3.5,
  rightWallX: 3.5,
  desk: { x: 0.0, z: -0.85, w: 1.9, d: 0.9, y0: 0, y1: 0.75 } as BoxBounds,
  whiteboard: { x: 0.0, z: -2.72, w: 2.2, d: 0.08, y0: 1.05, y1: 2.35 } as BoxBounds,
  marks: {
    host: [-0.75, 0.35] as [number, number],
    guest: [1.05, 0.25] as [number, number],
    behindDesk: [0.0, -1.45] as [number, number],
  },
};

export const STREET_LAYOUT = {
  floorY: 0,
  sidewalkY: 0,
  roadY: -0.14,
  curbZ: 1.45,
  facadeZ: -2.6,
  bench: { x: -1.45, z: -1.55, w: 1.5, d: 0.58, y0: 0, y1: 0.46 } as BoxBounds,
  lamp: { x: 1.85, z: 1.15, r: 0.11, y0: 0, y1: 3.8 },
  marks: {
    host: [0.15, 0.15] as [number, number],
    walkerStart: [-2.4, 0.45] as [number, number],
    walkerEnd: [0.85, 0.35] as [number, number],
  },
};

export const COURTROOM_LAYOUT = {
  floorY: 0,
  width: 7.4,
  depth: 6.6,
  height: 3.6,
  backWallZ: -3.0,
  podium: { x: 0.0, z: -1.45, w: 2.4, d: 0.95, y0: 0, y1: 1.08 } as BoxBounds,
  railZ: -0.25,
  marks: {
    speaker: [0.0, 0.55] as [number, number],
    leftCounsel: [-1.35, 0.65] as [number, number],
    rightCounsel: [1.35, 0.65] as [number, number],
  },
};

export const ROOM_LAYOUTS = {
  study: STUDY_LAYOUT,
  office: OFFICE_LAYOUT,
  street: STREET_LAYOUT,
  courtroom: COURTROOM_LAYOUT,
} as const;
