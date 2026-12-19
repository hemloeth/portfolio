import * as T from "three";
import { mesh, type Point } from "./geometry";

export function oval(
  g: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tilt = 0,
) {
  const b = mesh(g, new T.SphereGeometry(1, 20, 14), m, x, y, z);
  b.scale.set(w, h, d);
  b.rotation.z = tilt;
  return b;
}

// Horizontal cross sections, ordered from bottom to top. Last two values shift the centre.
type Section = [number, number, number, number?, number?];
export function loft(g: T.Object3D, m: T.Material, rows: Section[], round = 1, steps = 24) {
  const a: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  const pow = (x: number) => Math.sign(x) * Math.abs(x) ** round;
  rows.forEach(([y, w, d, z = 0, x = 0], j) => {
    for (let i = 0; i < steps; i++) {
      const t = (i * Math.PI * 2) / steps;
      a.push(x + w * pow(Math.sin(t)), y, z + d * pow(Math.cos(t)));
      uv.push(i / steps, j / (rows.length - 1));
      const v = steps * j + i,
        n = steps * j + ((i + 1) % steps);
      if (j) index.push(v - steps, n - steps, v, v, n - steps, n);
    }
  });
  const end = (rows.length - 1) * steps;
  for (let i = 1; i < steps - 1; i++) index.push(0, i + 1, i, end, end + i, end + i + 1);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(a, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return mesh(g, geo, m);
}

// A tapered strand or crease follows a curved spine, with smooth normals.
export function sweep(
  g: T.Group,
  m: T.Material,
  points: Point[],
  radii: number[],
  steps = 12,
  sides = 6,
) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const tube = new T.TubeGeometry(path, steps, 1, sides, false),
    p = tube.attributes.position;
  for (let i = 0; i <= steps; i++) {
    const c = path.getPointAt(i / steps),
      u = (i / steps) * (radii.length - 1),
      k = Math.min(radii.length - 2, Math.floor(u));
    const r = T.MathUtils.lerp(radii[k], radii[k + 1], u - k);
    for (let j = 0; j <= sides; j++) {
      const q = i * (sides + 1) + j;
      p.setXYZ(q, c.x + (p.getX(q) - c.x) * r, c.y + (p.getY(q) - c.y) * r, c.z + (p.getZ(q) - c.z) * r);
    }
  }
  return mesh(g, tube, m);
}
