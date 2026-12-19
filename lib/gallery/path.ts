import * as T from "three";
import { projects } from "@/data/projects";
import { V } from "./geometry";

type Pose = { origin: T.Vector3; yaw: number; side: number };
export const rooms: Pose[] = [
  { origin: V(0, 0, 0), yaw: 0, side: 1 },
  { origin: V(18, 0, -4), yaw: -Math.PI / 2, side: 1 },
];
const up = V(0, 1, 0);
export function local(index: number, x: number, y: number, z: number) {
  const room = rooms[index];
  return V(x, y, z).applyAxisAngle(up, room.yaw).add(room.origin);
}
for (let i = 2; i < projects.length; i++) {
  const previous = rooms[i - 1];
  rooms.push({
    origin: local(i - 1, previous.side * 21.75, 0, 3.6),
    yaw: previous.yaw - (previous.side * Math.PI) / 2,
    side: -previous.side,
  });
}

// The first rail bends around the lens, then the camera crosses the lit threshold.
const path = [
  [-1.9, 2.04, 4.705, 11.5, 2.58, 54],
  [-1.17, 2.14, 2.062, 8.34, 3, 54],
  [-0.24, 2.29, -0.29, 7, 4.2, 58],
  [0.38, 2.14, -1.792, 19.6, 5.4, 65],
  [1.37, 1.96, -3.775, 61, 4.5, 68],
  [2.96, 1.843, -4.615, 87.6, 2.3, 64],
  [4.969, 1.82, -4.25, 93, 1.78, 61],
  [7.63, 1.814, -4.09, 91, 2.29, 59],
  [8.92, 1.85, -4.321, 92.9, 2.9, 56],
  [9.804, 1.94, -4.626, 94.92, 3.13, 54],
  [10.712, 2.135, -4.96, 98.1, 2.16, 51.6],
];
for (let i = 1; i < rooms.length - 1; i++) {
  const { side, yaw } = rooms[i],
    angle = -T.MathUtils.radToDeg(yaw);
  for (const [x, y, z, turn, pitch, fov] of [
    [-0.51, 2.18, 6.07, 10, 2.52, 54],
    [0.26, 2.21, 4.94, 18, 3.35, 58],
    [1.55, 2.14, 4.05, 49, 4.4, 65],
    [3.394, 2.03, 3.766, 80, 3.61, 66],
    [5.53, 1.921, 3.566, 91, 3.16, 62],
    [7.82, 1.856, 3.472, 91, 2.4, 59],
    [10.03, 1.821, 3.586, 89, 2.38, 58],
    [11.865, 1.889, 3.82, 87, 2.618, 55],
    [13.264, 2.026, 4.172, 84, 2.47, 53],
    [14.462, 2.135, 4.56, 81.9, 2.16, 51.6],
  ]) {
    const point = local(i, side * x, y, z);
    path.push([...point.toArray(), angle + turn * side, pitch, fov]);
  }
}
export const rail = new T.CatmullRomCurve3(
  path.map((k) => V(k[0], k[1], k[2])),
  false,
  "catmullrom",
  0.42,
);
export const lens = new T.CatmullRomCurve3(
  path.map((k) => V(k[3], k[4], k[5])),
  false,
  "catmullrom",
  0.42,
);
