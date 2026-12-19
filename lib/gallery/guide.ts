import * as T from "three";
import { batch, box, disc, glow, group, line, lit, mesh, ring, steel } from "./geometry";
import { lettering } from "./lettering";

// Local pivots keep the visor, gloves and boots attached while the pilot banks.
export function pilot(scene: T.Scene, halo: T.Texture) {
  const root = group(scene),
    body = group(root),
    head = group(root, 0, 0.48),
    face = group(head);
  const porcelain = steel(0xfff4db, 0.19, 0.27),
    rubber = steel(0x111627, 0.21, 0.49),
    orange = steel(0xff5310, 0.16, 0.31),
    silver = steel(0x91a4bb, 0.84, 0.22),
    glass = new T.MeshPhysicalMaterial({
      color: 0x050d1e,
      metalness: 0.48,
      roughness: 0.21,
      clearcoat: 0.64,
      clearcoatRoughness: 0.14,
    }),
    ice = lit(0x93fcff),
    light = lit(0xffb049);
  const ball = (
    p: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => {
    const o = mesh(p, new T.SphereGeometry(1, 32, 20), m, x, y, z);
    o.scale.set(w, h, d);
    return o;
  };
  box(face, porcelain, 0, 0, 0, 1.89, 1.4, 1.25, 0.58);
  box(face, rubber, 0, -0.038, 0.247, 1.834, 1.22, 0.985, 0.49);
  box(face, glass, 0, -0.04, 0.306, 1.766, 1.151, 0.96, 0.478);
  line(
    face,
    ice,
    [
      [-0.136, -0.148, 0.793],
      [-0.085, -0.207, 0.798],
      [0, -0.23, 0.798],
      [0.085, -0.207, 0.798],
      [0.136, -0.148, 0.793],
    ],
    0.019,
  );
  // Headset, flexible aerial and signal lamp.
  line(
    face,
    rubber,
    [
      [-0.99, 0.029, 0],
      [-0.87, 0.54, 0],
      [-0.53, 0.742, 0],
      [0, 0.782, 0],
      [0.53, 0.742, 0],
      [0.87, 0.54, 0],
      [0.99, 0.029, 0],
    ],
    0.074,
  );
  line(
    face,
    silver,
    [
      [-0.73, 0.528, 0],
      [-0.9, 0.793, 0],
      [-0.952, 1.01, 0],
    ],
    0.028,
  );
  ball(face, orange, -0.952, 1.01, 0, 0.092, 0.092, 0.092);
  ball(face, light, -0.954, 1.039, 0.015, 0.073, 0.074, 0.074);
  glow(face, halo, 0xff601a, 0.68, -0.952, 1.05, 0.1, 0.68, 0.68);
  const eyes = group(head, 0, 0.025, 0.802);
  for (const s of [-1, 1]) {
    const x = 0.358 * s;
    ball(eyes, ice, x, 0, 0, 0.09, 0.176, 0.046);
    glow(eyes, halo, 0x30ddff, 0.55, x, 0, 0.05, 0.61, 0.74);
    for (let j = 0; j < 3; j++)
      box(
        face,
        lit(0xff805c),
        s * (0.48 + 0.052 * j),
        -0.18,
        0.772 - j * 0.012,
        0.023,
        0.064,
        0.024,
        0.01,
      ).rotation.z = -0.28;
    disc(face, rubber, s * 0.945, 0, 0, 0.39, 0.185, "x");
    disc(face, orange, s * 1.04, 0, 0, 0.354, 0.169, "x");
    disc(face, silver, s * 1.131, 0, 0, 0.233, 0.028, "x");
    disc(face, rubber, s * 1.152, 0, 0, 0.19, 0.033, "x");
    ring(face, ice, s * 1.171, 0, 0, 0.123, 0.013, "x");
  }
  batch(face);
  box(body, rubber, 0, -0.525, -0.265, 0.99, 1.015, 0.595, 0.2);
  ball(body, orange, 0, -0.561, 0, 0.603, 0.612, 0.445);
  disc(body, rubber, 0, -1.016, 0, 0.446, 0.146);
  ring(body, orange, 0, -0.254, 0, 0.51, 0.139);
  ring(body, rubber, 0, -0.195, 0, 0.41, 0.061);
  box(body, rubber, 0, -0.621, 0.418, 0.495, 0.329, 0.061, 0.058);
  const badge = group(body, 0, -0.623, 0.42);
  lettering(badge, "RA", porcelain, 0.375, 0.186, 0);
  const boots: T.Group[] = [];
  for (const s of [-1, 1]) {
    const boot = group(root, s * 0.27, -1, 0, s * 0.21);
    disc(boot, rubber, 0, -0.131, 0, 0.167, 0.341);
    box(boot, porcelain, 0, -0.374, 0.097, 0.46, 0.398, 0.624, 0.163);
    box(boot, rubber, 0, -0.505, 0.102, 0.467, 0.165, 0.63, 0.078);
    box(boot, orange, 0, -0.295, 0.384, 0.236, 0.063, 0.04, 0.018);
    batch(boot);
    boots.push(boot);
  }
  batch(body);
  // Upper sleeves end at the elbow pivots. The waving forearm swings as one assembly.
  const forearms = [-1, 1].map((s) => {
    const shoulder = group(root, s * 0.484, -0.423, 0);
    ball(shoulder, orange, s * 0.133, -0.121, 0, 0.207, 0.305, 0.214).rotation.z = s * 0.82;
    const elbow = group(shoulder, s * 0.33, -0.264, 0.035);
    ball(elbow, rubber, 0, 0, 0, 0.153, 0.153, 0.153);
    disc(elbow, silver, 0, 0.125, 0, 0.126, 0.25);
    disc(elbow, orange, 0, 0.218, 0, 0.166, 0.163);
    ring(elbow, rubber, 0, 0.299, 0, 0.141, 0.031);
    ball(elbow, porcelain, 0, 0.456, 0, 0.196, 0.198, 0.102);
    for (let k = -1; k <= 1; k++) {
      const length = k === 0 ? 0.163 : 0.132;
      ball(elbow, porcelain, k * 0.129, 0.634 + length * 0.28, 0, 0.064, length, 0.074).rotation.z =
        -k * 0.121;
    }
    ball(elbow, porcelain, -s * 0.181, 0.507, 0.038, 0.083, 0.151, 0.083).rotation.z = s * 0.61;
    batch(elbow);
    return elbow;
  });
  function pose(time: number, t: number, offset: number) {
    const wave = Math.sin(time * 1.26),
      phase = time % 5.6;
    const blink = 1 - 0.954 * Math.exp(-Math.pow((phase - 3.78) / 0.091, 2));
    const exit = T.MathUtils.smoothstep(t, 0.025, 0.42);
    const greeting =
      T.MathUtils.smoothstep(phase, 0, 0.48) * (1 - T.MathUtils.smoothstep(phase, 2.35, 3.25));
    root.position.set(
      -0.07 + Math.sin(time * 0.94) * 0.053 + exit * 5,
      0.07 + wave * 0.091 + exit * 1.74,
      1.16 - 0.34 * exit,
    );
    root.rotation.set(
      -0.035 + wave * 0.042,
      -0.25 + 0.083 * Math.sin(time * 1.18) + offset * 0.012 + exit * 2,
      0.04 * Math.cos(time * 1.25) - exit * 0.72,
    );
    head.rotation.set(
      0.035 * Math.sin(time * 1.84),
      0.102 + 0.16 * Math.sin(time * 0.99),
      0.069 + 0.09 * Math.sin(time * 1.42),
    );
    eyes.scale.y = blink;
    eyes.position.x = 0.043 * Math.sin(time * 1.56);
    forearms[0].rotation.set(0.31, 0, 2.49 + 0.15 * wave);
    forearms[1].rotation.set(
      0.26,
      -0.26,
      -2.17 + greeting * (1.63 + 0.32 * Math.sin(time * 8.3)) + 0.08 * wave,
    );
    boots[0].rotation.x = -0.29 + 0.135 * wave;
    boots[1].rotation.x = 0.21 - 0.144 * wave;
    root.visible = exit < 1;
  }
  return { root, pose };
}
