import { expect, test } from "@playwright/test";
import { Vector3 } from "three";
import { rooms } from "../lib/gallery/path";
import { walkingRoute } from "../lib/gallery/walkingRoute";

test("guide stays on the gallery floor and clears all plinths", () => {
  const up = new Vector3(0, 1, 0);
  const point = new Vector3();
  const clearance = rooms.map(() => Infinity);
  let elevation = 0;
  for (let j = 0; j <= 8000; j++) {
    const world = walkingRoute.getPoint(j / 8000);
    elevation = Math.max(elevation, Math.abs(world.y));
    rooms.forEach(({ origin, yaw, side }, i) => {
      const { x, z } = point.copy(world).sub(origin).applyAxisAngle(up, -yaw);
      // Projector and trainer use circular bases. Later displays have rectangular plinths.
      const gap =
        i === 0
          ? Math.hypot(x - 2.93, z + 2.62) - 1.31
          : i === 1
            ? Math.hypot(x - 0.93, z - 0.62) - 2.33
            : Math.hypot(
                Math.max(0, Math.abs(x - 0.93 * side) - 2.06),
                Math.max(0, Math.abs(z - 0.62) - 1.657),
              );
      clearance[i] = Math.min(clearance[i], gap);
    });
  }
  expect(elevation).toBe(0);
  clearance.forEach((gap, i) => expect(gap, "Room " + (i + 1)).toBeGreaterThan(0.35));
});
