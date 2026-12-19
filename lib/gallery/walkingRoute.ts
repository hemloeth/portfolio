import * as T from "three";
import { local, rooms } from "./path";

// Ten intervals per room, shared with the lens spline. All waypoints are on the gallery floor.
const points = [
  [-0.65, 0.8],
  [-0.49, -0.89],
  [-0.28, -2.77],
  [0.28, -4.28],
  [1.63, -5.06],
  [3.58, -4.94],
  [6.42, -4.26],
  [9.4, -3.91],
  [11.61, -3.64],
  [12.93, -3.05],
].map(([x, z]) => local(0, x, 0, z));
for (let i = 1; i < rooms.length; i++) {
  points.push(local(i, 1.35, 0, 4.05));
  if (i === rooms.length - 1) break;
  const side = rooms[i].side;
  for (const [x, z] of [
    [side === 1 ? 2.55 : -0.35, 4.02],
    [3.26, 3.87],
    [5.13, 3.63],
    [7.46, 3.6],
    [9.73, 3.6],
    [12.09, 3.6],
    [14.3, 3.6],
    [15.86, 3.6 + side * 0.31],
    [16.92, 3.6 + side * 0.93],
  ])
    points.push(local(i, x * side, 0, z));
}
export const walkingRoute = new T.CatmullRomCurve3(points, false, "catmullrom", 0.35);
