import * as T from "three";
import { batch, group, mesh, steel, type Point } from "./geometry";
import { oval, sweep } from "./sculpt";

const { sin, cos, PI, exp } = Math;
const gauss = (x: number, y: number) => exp(-x * x - y * y);

// Taper smoothly from temple through the cheek arch to the mandible.
function skullWidth(y: number) {
  const temple = T.MathUtils.smoothstep(-y, -0.25, 0.15);
  const jaw = T.MathUtils.smoothstep(-y, 0.13, 0.52);
  return 0.625 * (1 - 0.168 * Math.max(0, -y / 0.74) ** 1.7) * (1 - 0.084 * temple - 0.059 * jaw);
}

// Continuous cheek, jaw and nose surface. The same function places the lips on the skin.
function profile(x: number, y: number) {
  const a = Math.abs(x);
  const width = skullWidth(y);
  const z = 0.565 * Math.sqrt(Math.max(0, 1 - (x / width) ** 2 - (y / 0.74) ** 2));
  const jaw = 0.192 * Math.pow(Math.max(0, -y / 0.74), 2);
  return (
    z +
    jaw +
    0.022 * gauss((a - 0.353) / 0.145, (y + 0.153) / 0.085) +
    0.012 * gauss((a - 0.272) / 0.206, (y + 0.231) / 0.164) -
    0.009 * gauss((a - 0.239) / 0.046, (y + 0.314) / 0.044) -
    0.043 * gauss((a - 0.248) / 0.182, (y + 0.047) / 0.121) +
    0.032 * gauss((a - 0.216) / 0.188, (y - 0.139) / 0.09) +
    0.044 * gauss(x / 0.224, (y + 0.4) / 0.13) +
    0.046 * gauss(x / 0.072, (y + 0.047) / 0.208) +
    0.105 * gauss(x / 0.093, (y + 0.212) / 0.073) +
    0.025 * gauss((a - 0.074) / 0.044, (y + 0.23) / 0.045)
  );
}
export function portrait(head: T.Group, skin: T.MeshStandardMaterial, compact: boolean) {
  const face = group(head),
    eyes = group(head, 0, -0.048, 0);
  const dark = steel(0x241418, 0, 0.62),
    nose = steel(0xd38769, 0, 0.76),
    white = steel(0xfff6ee, 0, 0.41);
  const cheek = new T.Color(0xf58268),
    shade = new T.Color(0xb05642);
  const surface = new T.SphereGeometry(1, compact ? 80 : 144, compact ? 60 : 112);
  const p = surface.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) * 0.74,
      x = p.getX(i) * skullWidth(y);
    const f = T.MathUtils.smoothstep(p.getZ(i), 0, 0.42),
      base = p.getZ(i) * 0.565 + 0.192 * Math.max(0, -y / 0.74) ** 2;
    const z = T.MathUtils.lerp(base, profile(x, y), f);
    // Lengthen the jaw below the lower lip, keeping the smile anchored.
    const chin = T.MathUtils.smoothstep(-y, 0.435, 0.78);
    p.setXYZ(i, x, y + 0.006 * chin, z);
    const flush =
      gauss((Math.abs(x) - 0.386) / 0.167, (y + 0.211) / 0.113) +
      0.65 * gauss(x / 0.113, (y + 0.212) / 0.078);
    const socket = gauss((Math.abs(x) - 0.247) / 0.174, (y - 0.021) / 0.099);
    const c = skin.color
      .clone()
      .lerp(cheek, 0.34 * flush * f)
      .lerp(shade, 0.29 * socket * f + 0.085 * gauss(x / 0.103, (y + 0.255) / 0.028) * f);
    colors.push(c.r, c.g, c.b);
  }
  surface.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  surface.computeVertexNormals();
  mesh(face, surface, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 }));

  for (const s of [-1, 1]) {
    oval(face, skin, s * 0.55, -0.122, 0, 0.112, 0.166, 0.086, -s * 0.18);
    oval(face, nose, s * 0.587, -0.12, 0.049, 0.054, 0.099, 0.04, -s * 0.125);
    oval(face, skin, s * 0.563, -0.136, 0.074, 0.035, 0.067, 0.03);
    oval(face, nose, s * 0.065, -0.237, profile(0.065, -0.237), 0.016, 0.005, 0.007, s * 0.22);
    // Build the eye as a curved almond following the face, with a single flush iris.
    const cols = compact ? 52 : 98,
      rows = compact ? 30 : 58;
    const xyz: number[] = [],
      rgb: number[] = [],
      indices: number[] = [];
    const upper: Point[] = [];
    const almond = (u: number, v: number): Point => {
      const x = s * (0.251 + u * 0.131),
        a = Math.max(0, 1 - u * u) ** 0.55;
      const y = -0.011 * u + a * (0.101 * v - 0.068 * (1 - v)) - 0.022 * u * u;
      return [x, y, profile(x, y - 0.048) + 0.009 + 0.062 * a * Math.sin(v * PI)];
    };
    const cocoa = new T.Color(0x422322),
      honey = new T.Color(0x97532c),
      deep = new T.Color(0x140f19),
      snow = new T.Color(0xfffaf6);
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = (i / cols) * 2 - 1,
          v = j / rows,
          q = almond(u, v),
          dx = q[0] - s * 0.239 - 0.014,
          dy = q[1] - 0.018;
        const d = Math.hypot(dx, dy);
        const c = cocoa.clone().lerp(honey, Math.max(0, -dy * 14));
        c.lerp(deep, 1 - T.MathUtils.smoothstep(d, 0.059, 0.066));
        c.lerp(deep, T.MathUtils.smoothstep(d, 0.076, 0.082));
        c.lerp(snow, T.MathUtils.smoothstep(d, 0.086, 0.091));
        c.multiplyScalar(1 - 0.38 * v ** 6);
        c.lerp(snow, 1 - T.MathUtils.smoothstep(Math.hypot(dx + 0.027, dy - 0.038), 0.018, 0.025));
        c.lerp(snow, 0.93 * (1 - T.MathUtils.smoothstep(Math.hypot(dx - 0.037, dy + 0.021), 0.004, 0.01)));
        xyz.push(...q);
        rgb.push(c.r, c.g, c.b);
        const k = j * (cols + 1) + i;
        if (i && j) {
          const a = k - cols - 2,
            b = k - cols - 1;
          indices.push(...(s === 1 ? [a, b, k, a, k, k - 1] : [a, k, b, a, k - 1, k]));
        }
      }
    const eyeGeo = new T.BufferGeometry();
    eyeGeo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    eyeGeo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    eyeGeo.setIndex(indices);
    eyeGeo.computeVertexNormals();
    mesh(
      eyes,
      eyeGeo,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.43, side: T.DoubleSide }),
    );
    for (let j = 0; j < 17; j++) upper.push(almond(j / 8 - 1, 1));
    sweep(eyes, dark, upper, [0.001, 0.01, 0.012, 0.014, 0.003], 25);

    const brow: Point[] = [0.098, 0.177, 0.276, 0.357, 0.442].map((x, i) => {
      const y = [0.181, 0.177, 0.166, 0.147, 0.093][i] + (s > 0 ? 0.009 : 0);
      return [s * x, y, profile(x, y) + 0.017];
    });
    sweep(face, dark, brow, [0.025, 0.036, 0.033, 0.024, 0.002], 25, 10);
  }
  const arc = (offset: number, depth: number): Point[] =>
    Array.from({ length: 21 }, (_, i) => {
      const u = i / 10 - 1,
        x = u * 0.232,
        y = -0.373 + 0.059 * u * u + 0.009 * u + offset * (1 - u * u);
      return [x, y, profile(x, y) + depth];
    });
  sweep(face, steel(0xeb9074, 0, 0.61), arc(-0.016, 0.006), [0.001, 0.019, 0.026, 0.017, 0.002], 30);
  sweep(face, steel(0x793531, 0, 0.71), arc(0, 0.016), [0.004, 0.023, 0.037, 0.028, 0.003], 30);
  sweep(face, white, arc(0.006, 0.035), [0.0001, 0.013, 0.024, 0.017, 0.0001], 30);
  oval(face, nose, 0.232, -0.305, profile(0.232, -0.305), 0.012, 0.012, 0.006);
  quiff(face);
  batch(face);
  batch(eyes);
  return eyes;
}

function quiff(face: T.Group) {
  const tones = [0x291610, 0x321c1b, 0x4a281d, 0x603325].map((c) => steel(c, 0.04, 0.54));
  // Close fade, cut above the ears and following the skull.
  const crop = new T.PlaneGeometry(1, 1, 128, 18);
  const vertices = crop.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const angle = vertices.getX(i) * 2 * PI,
      t = vertices.getY(i) + 0.5;
    const side = Math.abs(angle);
    const edge =
      0.387 +
      0.023 * sin(3 * side) -
      0.329 * T.MathUtils.smoothstep(side, 0.95, 1.16) -
      0.255 * T.MathUtils.smoothstep(side, 1.67, 2.35);
    const y = T.MathUtils.lerp(edge, 0.68, t),
      r = Math.sqrt(1 - (y / 0.74) ** 2);
    const thickness = 0.005 + 0.026 * T.MathUtils.smoothstep(t, 0, 0.38);
    vertices.setXYZ(
      i,
      (skullWidth(y) * r + thickness) * sin(angle),
      y,
      (0.565 * r + thickness) * cos(angle),
    );
  }
  crop.computeVertexNormals();
  mesh(face, crop, tones[0]);
  // Sculpt swept locks with fluted cross-sections, lighter ridges and dark roots.
  oval(face, tones[0], 0, 0.448, -0.07, 0.632, 0.446, 0.506);
  const hair = steel(0xffffff, 0, 0.54);
  hair.vertexColors = true;
  function lock(path: Point[], width: number, seed: number) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
    const n = 24,
      m = 36,
      geo = new T.TubeGeometry(curve, n, 1, m, false);
    const pos = geo.attributes.position,
      colors = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        c = curve.getPointAt(t);
      const r = width * (0.022 + Math.pow(sin(PI * t), 0.61) * (1.24 - 0.55 * t));
      for (let j = 0; j <= m; j++) {
        const a = (j * 2 * PI) / m + 0.38 * t + seed;
        const ridge = 0.56 * cos(7 * a) + 0.28 * sin(11 * a) + 0.16 * cos(15 * a);
        const k = i * (m + 1) + j;
        const v = new T.Vector3()
          .fromBufferAttribute(pos, k)
          .sub(c)
          .multiplyScalar(r * (1 + 0.114 * ridge))
          .add(c);
        pos.setXYZ(k, v.x, v.y, v.z);
        const color = new T.Color(0x271510).lerp(
          new T.Color(0x613115),
          (0.46 + 0.33 * ridge + 0.12 * cos(a * 3)) * (0.28 + 0.72 * sin(t * PI)),
        );
        colors.push(color.r, color.g, color.b);
      }
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    mesh(face, geo, hair);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = i * 0.079;
      lock(
        [
          [side * 0.556, 0.025 + y, 0.11],
          [side * 0.61, 0.211 + y, 0.074],
          [side * 0.598, 0.311 + y, -0.116],
          [side * 0.43, 0.352 + y, -0.409],
        ],
        0.055 + i * 0.013,
        i,
      );
    }
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.108,
      edge = Math.abs(i) / 4,
      bend = 0.146 - 0.18 * x + 0.074 * cos(i * 2);
    const h = 0.975 - 0.32 * edge ** 1.8 + 0.062 * sin(i * 4 + 0.45);
    lock(
      [
        [x, 0.371 - 0.011 * edge, 0.373 - 0.151 * edge ** 2],
        [x * 1.12 + 0.025 * sin(i), 0.53 - 0.019 * edge, 0.408 - 0.155 * edge ** 2],
        [x * 1.18 + 0.088 * sin(i + 0.3), 0.723 - 0.14 * edge, 0.352 - 0.126 * edge ** 2],
        [x + bend * 0.67, h - 0.069, 0.162],
        [x + bend, h, -0.107],
        [x * 0.94 + bend * 0.69, 0.518, -0.355],
      ],
      0.162 - 0.029 * edge + 0.018 * cos(i * 2),
      i,
    );
  }
}
