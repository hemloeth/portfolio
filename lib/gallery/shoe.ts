import * as T from "three";
import { batch, box, disc, draw, group, line, lit, mesh, ring, steel, type Point } from "./geometry";

// Longitudinal cross-sections of the last. Each row holds the station,
// half width, sole elevation, height of the upper and width of the collar.
const last = [
  [-1.92, 0.015, 0.37, 0.025, 0],
  [-1.87, 0.22, 0.25, 0.14, 0],
  [-1.72, 0.43, 0.135, 0.29, 0],
  [-1.4, 0.605, 0.056, 0.4, 0],
  [-0.98, 0.675, 0.018, 0.474, 0],
  [-0.57, 0.65, 0.02, 0.604, 0],
  [-0.22, 0.586, 0.046, 0.782, 0],
  [0.16, 0.474, 0.075, 1.03, 0],
  [0.48, 0.442, 0.102, 1.185, 0.085],
  [0.73, 0.47, 0.117, 1.085, 0.267],
  [0.99, 0.506, 0.134, 0.883, 0.329],
  [1.28, 0.55, 0.156, 0.88, 0.337],
  [1.56, 0.529, 0.18, 1.013, 0.297],
  [1.78, 0.423, 0.205, 1.11, 0.14],
  [1.89, 0.21, 0.25, 0.96, 0],
  [1.91, 0.024, 0.28, 0.68, 0],
];
function section(x: number) {
  let i = 0;
  while (i < last.length - 2 && last[i + 1][0] < x) i++;
  const a = last[i],
    b = last[i + 1],
    t = (x - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => T.MathUtils.lerp(v, b[j], t));
}
function surface(
  parent: T.Group,
  m: T.Material,
  n: number,
  k: number,
  vertex: (u: number, v: number) => Point,
) {
  const geo = new T.PlaneGeometry(1, 1, n, k);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) position.setXYZ(i, ...vertex(uv.getX(i), uv.getY(i)));
  geo.computeVertexNormals();
  m.side = T.DoubleSide;
  return mesh(parent, geo, m);
}
export function trainer(room: T.Group) {
  const stage = group(room, 0.93, 0, 0.62),
    shoe = group(room, 0.93, 1.99, 0.62, -0.24);
  const ink = steel(0x111318, 0.38, 0.38),
    rubber = steel(0x202226, 0.14, 0.53);
  const lime = steel(0xc6ff04, 0.16, 0.38),
    edge = steel(0xe5ff58, 0.05, 0.36),
    silver = steel(0x99a0a7, 0.55, 0.27);
  const led = lit(0xe2ff3f),
    leather = steel(0x38393c, 0.23, 0.49);
  lime.emissive.set(0x526500);
  const pattern = draw(256, 256, (c) => {
    c.fillStyle = "#585a5d";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#111216";
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 16; i++) {
        c.beginPath();
        c.ellipse(i * 16 + (j % 2) * 8, j * 16, 5.2, 7, 0.4, 0, Math.PI * 2);
        c.fill();
      }
  });
  pattern.wrapS = pattern.wrapT = T.RepeatWrapping;
  pattern.repeat.set(6, 2);
  const knit = new T.MeshStandardMaterial({
    map: pattern,
    bumpMap: pattern,
    bumpScale: 0.09,
    color: 0x656972,
    roughness: 0.73,
  });
  shoe.rotation.z = -0.157;
  shoe.rotation.x = 0.24;

  for (const sign of [-1, 1]) {
    surface(shoe, knit, 96, 22, (u, v) => {
      const [x, w, b, h, opening] = section(-1.92 + 3.83 * u);
      const angle = (v * Math.PI) / 2;
      return [
        x,
        b + 0.09 + h * Math.sin(angle),
        sign * (opening + (w - opening) * Math.cos(angle) ** 0.87),
      ];
    });
    // Form the sole and outsole from closed half ellipses with moulded ribs.
    for (const [low, high, m] of [
      [-0.4, -0.31, ink],
      [-0.31, 0.025, lime],
      [0.025, 0.102, edge],
    ] as const) {
      surface(shoe, m, 156, 8, (u, v) => {
        const [x, w, b] = section(-1.92 + 3.83 * u);
        const y = T.MathUtils.lerp(low, high, v);
        const ridges = low === -0.31 ? 0.008 * Math.sin(x * 104 + y * 9) : 0;
        return [
          x * (1 - y * 0.105),
          b + y * (0.64 + 0.69 * u) + 0.025,
          sign * w * (1.047 - 0.072 * y + ridges + 0.018 * Math.sin(v * Math.PI)),
        ];
      });
    }
    surface(shoe, ink, 80, 2, (u, v) => {
      const [x, w, b] = section(-1.92 + 3.83 * u);
      return [x * 1.042, b - 0.4 * (0.64 + 0.69 * u) + 0.025, sign * 1.08 * v * w];
    });
    const collar: Point[] = [];
    for (const [x, , b, h, opening] of last.slice(7, -1))
      collar.push([x, b + h + 0.085, opening * sign]);
    line(shoe, leather, collar, 0.051);
    surface(shoe, ink, 38, 6, (u, v) => {
      const [x, , b, h, opening] = section(0.16 + 1.73 * u);
      return [x, b + 0.09 + h - 0.42 * (1 - v), sign * opening * (0.8 + 0.2 * v)];
    });
    // Flexible side cage and twin velocity marks.
    for (let i = 0; i < 5; i++) {
      const x = 0.57 + i * 0.245;
      line(
        shoe,
        ink,
        [
          [x, section(x)[2] + 0.138, sign * (section(x)[1] + 0.019)],
          [x + 0.065, 0.52, sign * (section(x + 0.065)[1] + 0.012)],
          [x + 0.2, 0.884, sign * (section(x + 0.2)[1] - 0.022)],
        ],
        0.037,
      );
    }
    for (const offset of [-0.04, 0.105]) {
      surface(shoe, edge, 70, 2, (u, v) => {
        const x = -1.53 + u * 2.92;
        const [, w, b, h, o] = section(x);
        const y =
          0.037 + u * 0.62 + Math.sin(u * 6.28) * 0.041 + (offset + 0.091 * v) * Math.sin(u * Math.PI);
        return [
          x,
          b + 0.09 + y,
          sign * (o + (w - o) * Math.pow(Math.sqrt(Math.max(0.002, 1 - (y / h) ** 2)), 0.87) + 0.039),
        ];
      });
    }
    for (let i = 0; i < 6; i++) {
      const x = -0.62 + i * 0.195;
      const [, w, b, h] = section(x);
      const [, nw, nb, nh] = section(x + 0.15);
      const lace: Point[] = [
        [x, b + h * 0.824 + 0.09, sign * w * 0.61],
        [x + 0.056, b + h + 0.104, sign * 0.153],
        [x + 0.126, nb + nh + 0.11, -sign * 0.17],
        [x + 0.15, nb + nh * 0.824 + 0.09, -sign * nw * 0.61],
      ];
      line(
        shoe,
        leather,
        [
          [x + 0.108, b + 0.18, sign * w],
          [x + 0.013, b + h * 0.84 + 0.09, sign * w * 0.64],
        ],
        0.033,
        8,
      );
      line(shoe, i === 5 ? lime : rubber, lace, 0.026, 16);
    }
  }
  for (let i = 0; i < 23; i++) {
    const x = -1.854 + i * 0.166,
      [, w, b] = section(x);
    const tread = box(
      shoe,
      ink,
      x * 1.045,
      b - 0.4 * (0.64 + (0.69 * i) / 22),
      0,
      0.1,
      0.085,
      w * 1.93,
      0.024,
    );
    tread.rotation.y = 0.19;
  }
  box(shoe, rubber, 1.04, 0.76, 0, 1.36, 0.168, 0.58, 0.075);
  line(
    shoe,
    lime,
    [
      [1.73, 1.346, -0.126],
      [1.986, 1.506, 0.015],
      [1.915, 1.061, 0.114],
    ],
    0.03,
  );
  disc(stage, ink, 0, 0.106, 0, 2.33, 0.212);
  disc(stage, led, 0, 0.225, 0, 2.21, 0.026);
  disc(stage, rubber, 0, 0.294, 0, 2.154, 0.11);
  disc(stage, ink, 0, 0.369, 0, 1.962, 0.058);
  for (const r of [1.67, 1.74, 1.81, 1.92]) ring(stage, r === 1.81 ? led : silver, 0, 0.4, 0, r, 0.01);
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36;
    const bar = box(
      stage,
      i % 6 === 0 ? led : leather,
      1.55 * Math.cos(a),
      0.402,
      1.55 * Math.sin(a),
      i % 6 === 0 ? 0.17 : 0.076,
      0.008,
      0.016,
    );
    bar.rotation.y = -a;
  }
  for (const r of [2.35, 2.51]) {
    ring(stage, ink, 0, 4.651, 0, r, 0.074);
    ring(stage, r === 2.35 ? led : lit(0xf5ffe2), 0, 4.59, 0, r, 0.039);
  }
  for (const a of [0, 2.09, 4.19])
    disc(stage, silver, Math.cos(a) * 2.42, 5.92, Math.sin(a) * 2.42, 0.012, 2.5, "y", 8);
  const lamp = new T.PointLight(0xedf3ff, 17, 6);
  lamp.position.set(1.07, 3.87, 2.29);
  room.add(lamp);
  batch(stage);
  batch(shoe);
  return { stage, shoe };
}
