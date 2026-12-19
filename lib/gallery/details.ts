import * as T from "three";
import { batch, box, group, line, ring, steel } from "./geometry";
import { loft, oval, sweep } from "./sculpt";

export function makeHand(hand: T.Group, side: number, skin: T.Material) {
  const palm = group(hand),
    nails = steel(0xf5bb9d, 0, 0.44);
  loft(
    palm,
    skin,
    [
      [-0.152, 0.077, 0.024],
      [-0.13, 0.1, 0.036],
      [-0.069, 0.105, 0.047],
      [0.009, 0.082, 0.055],
      [0.089, 0.076, 0.058],
      [0.131, 0.074, 0.061],
    ],
    0.76,
  );
  oval(palm, skin, 0.062 * side, -0.053, 0.024, 0.054, 0.076, 0.037, side * 0.23);
  batch(palm);
  // Local -Y points down the fingers. Index to little finger, then the opposed thumb.
  const digits = [0.169, 0.187, 0.173, 0.137, 0.129].map((length, i) => {
    const thumb = i === 4,
      x = side * (thumb ? 0.081 : 0.074 - i * 0.0495);
    const base = group(
      hand,
      x,
      thumb ? -0.022 : -0.122 + [0, -0.006, 0.001, 0.019, 0][i],
      thumb ? 0.026 : 0,
    );
    const radius = [0.0255, 0.026, 0.024, 0.022, 0.031][i];
    const phalanges: T.Group[] = [];
    let joint = base;
    const ratios = thumb ? [0.55, 0.45] : [0.44, 0.326, 0.234];
    ratios.forEach((ratio, j) => {
      const r = radius * (1 - j * 0.089),
        h = length * ratio;
      const segment = group(joint);
      phalanges.push(joint);
      loft(
        segment,
        skin,
        [
          [-h - r * 0.88, r * 0.15, r * 0.16],
          [-h - r * 0.77, r * 0.55, r * 0.53],
          [-h - r * 0.55, r * 0.82, r * 0.8],
          [-h, r, r * 0.97],
          [-h * 0.55, r * 0.89, r * 0.91],
          [0, r, r],
          [r * 0.55, r * 0.76, r * 0.76],
        ],
        0.919,
        12,
      );
      if (j === ratios.length - 1)
        oval(segment, nails, 0, -h * 0.85, -r * 0.902, r * 0.635, r * 0.81, r * 0.139);
      batch(segment);
      joint = group(joint, 0, -h, 0);
    });
    return (open: number, t: number) => {
      base.rotation.z = side * (thumb ? 0.811 - 0.263 * (1 - open) : (1.24 - i) * (0.041 + 0.088 * open));
      base.rotation.y = thumb ? -side * 0.74 : 0;
      phalanges.forEach(
        (joint, j) =>
          (joint.rotation.x = -(
            0.075 +
            0.027 * Math.sin(t * 3.2 + i) +
            (0.155 + 0.045 * i) * (1 - open) * (j === 1 ? 1.52 : j === 0 ? 0.91 : 0.65)
          )),
      );
    };
  });
  return (open: number, t: number) => digits.forEach((move) => move(open, t));
}

// A sneaker last is lofted from heel to toe. The sole curves upward under the toes.
export function sneaker(foot: T.Group, s: number) {
  const sole = steel(0xe9dfcb, 0.04, 0.53),
    suede = steel(0xf69806, 0, 0.83),
    knit = steel(0xffac09, 0, 0.74),
    ink = steel(0xbd6713, 0.04, 0.54),
    red = steel(0xffc442, 0.07, 0.4);
  const last = group(foot);
  last.rotation.x = Math.PI / 2;
  const sections = [
    [-0.206, 0.041, 0.195],
    [-0.186, 0.112, 0.212],
    [-0.14, 0.144, 0.221],
    [-0.046, 0.154, 0.222],
    [0.065, 0.148, 0.187],
    [0.148, 0.147, 0.137],
    [0.241, 0.166, 0.078],
    [0.326, 0.163, 0.054],
    [0.391, 0.139, 0.042],
    [0.437, 0.083, 0.023],
    [0.451, 0.024, 0.012],
  ];
  const lift = (z: number) => Math.max(0, z - 0.302) * 0.318;
  function layer(m: T.Material, lo: number, hi: number, w: number) {
    loft(
      last,
      m,
      sections.map(([z, width]) => [z, width * w, (hi - lo) / 2, -(hi + lo) / 2 - lift(z)]),
      0.53,
    );
  }
  layer(ink, -0.16, -0.129, 1.04);
  layer(sole, -0.13, -0.06, 1.06);
  layer(suede, -0.064, -0.044, 1.019);
  loft(
    last,
    knit,
    sections.map(([z, width, top]) => [z, width, (top + 0.089) / 2, -(top - 0.089) / 2 - lift(z)]),
    0.71,
  );
  for (const q of [-1, 1]) {
    const panel = group(foot);
    panel.scale.x = q;
    sweep(
      panel,
      suede,
      [
        [0.143, 0.132, -0.135],
        [0.138, 0.112, 0.072],
        [0.147, 0.016, 0.226],
        [0.146, -0.017, 0.33],
      ],
      [0.034, 0.036, 0.021, 0.016],
    );
    sweep(
      panel,
      red,
      [
        [0.155, 0.083, -0.133],
        [0.157, -0.003, 0.011],
        [0.159, 0.034, 0.113],
        [0.16, 0.019, 0.218],
      ],
      [0.013, 0.031, 0.02, 0.003],
    );
    for (let i = 0; i < 7; i++)
      box(panel, ink, 0.151, -0.14, -0.135 + i * 0.068, 0.02, 0.022, 0.016, 0.004);
  }
  box(foot, red, 0, 0.134, -0.193, 0.123, 0.161, 0.041, 0.014);
  const tongue = box(foot, ink, 0, 0.158, 0.135, 0.174, 0.059, 0.285, 0.025);
  tongue.rotation.x = 0.618;
  box(foot, red, 0, 0.237, 0.061, 0.095, 0.034, 0.039, 0.012).rotation.x = 0.58;
  for (let i = 0; i < 5; i++) {
    const z = 0.066 + i * 0.043,
      y = 0.217 - i * 0.029;
    for (const q of [-1, 1]) {
      ring(foot, ink, q * 0.1, y - 0.018, z, 0.015, 0.004, "y");
      line(
        foot,
        sole,
        [
          [q * 0.104, y - 0.018, z],
          [0, y + 0.011, z + 0.017],
          [-q * 0.099, y - 0.04, z + 0.035],
        ],
        0.009,
        7,
      );
    }
  }
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 2; k++)
      oval(foot, suede, j * 0.035, 0.054 - k * 0.003, 0.321 + 0.035 * k, 0.006, 0.006, 0.008);
  foot.rotation.y = s * 0.247;
  batch(foot);
}
