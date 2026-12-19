import * as T from "three";
import { batch, box, disc, group, line, lit, mesh, ring, steel } from "./geometry";
import { lettering } from "./lettering";
import { demonstrations } from "./skills";

const sin = Math.sin;
export function createGuide(parent: T.Object3D, halo: T.Texture, exhibits = false) {
  const root = group(parent),
    hips = group(root, 0, 1.24),
    torso = group(hips),
    jacket = group(torso),
    head = group(torso, 0, 1.56),
    face = group(head);
  const skin = steel(0xbc653e, 0, 0.63),
    warm = steel(0x9b452e, 0, 0.64),
    hair = steel(0x18111c, 0.045, 0.55),
    strand = steel(0x2c1c24, 0.04, 0.53);
  const dark = steel(0x12152a, 0, 0.65),
    denim = steel(0x27304c, 0.04, 0.67),
    cloth = steel(0xff5213, 0, 0.5),
    hem = steel(0xca3210, 0, 0.58),
    cream = steel(0xffedd3, 0, 0.58),
    white = steel(0xfffbf0, 0, 0.41),
    pupil = steel(0x180f15, 0.03, 0.24),
    gold = steel(0xf4aa48, 0.72, 0.29),
    shine = lit(0xffffff);
  function ball(
    g: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt = 0,
  ) {
    const b = mesh(g, new T.SphereGeometry(1, exhibits ? 16 : 32, exhibits ? 12 : 22), m, x, y, z);
    b.scale.set(w, h, d);
    b.rotation.z = tilt;
    return b;
  }
  const shadow = mesh(
    root,
    new T.PlaneGeometry(2.2, 1.11),
    new T.MeshBasicMaterial({
      map: halo,
      color: 0,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
    0,
    0.019,
    0,
  );
  shadow.rotation.x = -Math.PI / 2;
  // Taper the cheeks to a narrower chin and bring the jaw forward.
  const skull = new T.SphereGeometry(1, 48, 36),
    pos = skull.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      jaw = Math.max(0, -y);
    pos.setXYZ(
      i,
      pos.getX(i) * 0.607 * (1 - 0.16 * jaw * jaw),
      0.673 * y,
      pos.getZ(i) * 0.548 + 0.118 * jaw * jaw,
    );
  }
  skull.computeVertexNormals();
  mesh(face, skull, skin);
  ball(face, skin, 0, -0.125, 0.535, 0.093, 0.081, 0.095);
  ball(face, warm, 0, -0.167, 0.562, 0.064, 0.028, 0.044);
  const eyes = group(head, 0, -0.023, 0);
  for (const s of [-1, 1]) {
    ball(face, skin, s * 0.594, -0.074, 0, 0.122, 0.165, 0.092, s * -0.19);
    ball(face, warm, s * 0.625, -0.076, 0.057, 0.068, 0.094, 0.049);
    const eye = group(eyes, 0.237 * s, 0, 0.489, s * 0.295);
    ball(eye, white, 0, 0, 0, 0.137, 0.149, 0.061);
    ball(eye, pupil, -s * 0.009, 0.003, 0.044, 0.087, 0.112, 0.04);
    ball(eye, warm, -s * 0.009, -0.012, 0.061, 0.071, 0.089, 0.027);
    ball(eye, pupil, -s * 0.009, 0.004, 0.078, 0.062, 0.083, 0.02);
    ball(eye, shine, -0.033, 0.049, 0.098, 0.024, 0.024, 0.009);
    ball(eye, shine, 0.03, -0.034, 0.096, 0.01, 0.01, 0.008);
    line(
      eye,
      hair,
      [
        [-0.136, 0.027, 0],
        [-0.088, 0.118, 0.021],
        [0, 0.149, 0.018],
        [0.093, 0.114, 0.018],
        [0.137, 0.036, 0],
      ],
      0.013,
    );
    const brow = group(face, 0.243 * s, 0.204 + (s > 0 ? 0.03 : 0), 0.459, 0.36 * s);
    line(
      brow,
      hair,
      [
        [-s * 0.131, 0, 0.02],
        [0, 0.049, 0.023],
        [0.101 * s, 0.044, 0.003],
        [s * 0.159, 0.011, -0.028],
      ],
      0.031,
    );
    ball(face, hair, s * 0.539, 0.17, 0.11, 0.079, 0.246, 0.183, -s * 0.085);
  }
  ring(face, gold, 0.65, -0.217, 0.065, 0.052, 0.013, "z");
  line(
    face,
    hair,
    [
      [-0.176, -0.294, 0.482],
      [-0.107, -0.337, 0.485],
      [0, -0.358, 0.487],
      [0.097, -0.337, 0.486],
      [0.187, -0.275, 0.483],
    ],
    0.021,
  );
  line(
    face,
    white,
    [
      [-0.139, -0.305, 0.49],
      [0, -0.334, 0.495],
      [0.144, -0.294, 0.49],
    ],
    0.016,
  );
  ball(face, strand, 0, -0.534, 0.381, 0.123, 0.058, 0.039);
  // Layered, swept hair with individually tilted locks.
  ball(face, hair, 0, 0.306, -0.103, 0.656, 0.566, 0.562);
  for (let j = 0; j < 8; j++) {
    const f = j / 7;
    ball(
      face,
      j % 3 === 1 ? strand : hair,
      -0.47 + 0.134 * j,
      0.499 + 0.161 * sin(f * 3.2),
      0.274 + 0.06 * sin(f * 3),
      0.176,
      0.334 - 0.062 * f,
      0.228,
      -0.88 + 0.51 * f,
    );
  }
  ball(face, hair, -0.27, 0.525, 0.436, 0.39, 0.165, 0.162, 0.42);
  ball(face, strand, -0.36, 0.465, 0.459, 0.267, 0.092, 0.115, 0.61);
  ball(face, hair, 0.41, 0.479, 0.343, 0.299, 0.147, 0.179, -0.83);
  batch(face);
  // Streetwear, ribbed cuffs, hoodie strings and a raised varsity patch.
  disc(jacket, skin, 0, 0.933, 0, 0.175, 0.392);
  box(jacket, dark, 0, 0.428, 0, 0.84, 1.013, 0.527, 0.246);
  ball(jacket, denim, 0, 0.803, -0.185, 0.493, 0.255, 0.326);
  ring(jacket, dark, 0, 0.84, 0, 0.302, 0.094);
  box(jacket, dark, 0, 0.01, 0, 0.831, 0.198, 0.54, 0.077);
  const patch = group(jacket, 0, 0.538, 0.227);
  lettering(patch, "RA", cream, 0.301, 0.161, 0);
  for (const s of [-1, 1]) {
    box(jacket, cloth, s * 0.354, 0.439, 0, 0.307, 0.948, 0.562, 0.141).rotation.z = -s * 0.042;
    line(
      jacket,
      cream,
      [
        [s * 0.177, 0.812, 0.208],
        [s * 0.212, 0.719, 0.289],
        [s * 0.226, 0.487, 0.299],
      ],
      0.013,
    );
    line(
      jacket,
      hem,
      [
        [s * 0.429, 0.355, 0.263],
        [s * 0.268, 0.204, 0.276],
      ],
      0.024,
    );
  }
  batch(jacket);
  const limbs = [-1, 1].map((s) => {
    const leg = group(hips, s * 0.214, 0, 0, s * 0.104),
      thigh = group(leg);
    box(thigh, denim, 0, -0.261, 0, 0.381, 0.777, 0.433, 0.158);
    box(thigh, dark, s * 0.151, -0.27, 0.032, 0.112, 0.292, 0.325, 0.047);
    batch(thigh);
    const knee = group(leg, 0, -0.527),
      shin = group(knee);
    box(shin, denim, 0, -0.222, 0, 0.337, 0.666, 0.368, 0.14);
    disc(shin, dark, 0, -0.434, 0, 0.181, 0.113);
    batch(shin);
    const foot = group(knee, 0, -0.548, 0, s * 0.126);
    box(foot, cream, 0, -0.081, 0.104, 0.411, 0.158, 0.675, 0.063);
    box(foot, white, 0, 0.005, 0.091, 0.393, 0.233, 0.617, 0.113);
    box(foot, cloth, 0, 0.055, -0.05, 0.407, 0.207, 0.339, 0.086);
    for (let i = 0; i < 3; i++)
      box(foot, denim, 0, 0.139 - i * 0.016, 0.095 + i * 0.064, 0.248, 0.029, 0.032, 0.014);
    batch(foot);
    const arm = group(torso, s * 0.477, 0.737, 0),
      upper = group(arm);
    ball(upper, cloth, 0, -0.177, 0, 0.179, 0.369, 0.199);
    disc(upper, cream, 0, -0.233, 0, 0.203, 0.052);
    batch(upper);
    const elbow = group(arm, 0, -0.421),
      sleeve = group(elbow);
    ball(sleeve, cloth, 0, -0.134, 0, 0.17, 0.306, 0.18);
    disc(sleeve, hem, 0, -0.346, 0, 0.132, 0.115);
    batch(sleeve);
    const hand = group(elbow, 0, -0.455);
    ball(hand, skin, 0, -0.037, 0, 0.131, 0.156, 0.076);
    for (let k = 0; k < 4; k++)
      ball(
        hand,
        skin,
        (k - 1.5) * 0.063,
        -0.184 + Math.abs(k - 1.5) * 0.018,
        0,
        0.035,
        0.125 - Math.abs(k - 1.4) * 0.022,
        0.042,
        (k - 1.5) * 0.109,
      );
    ball(hand, skin, s * 0.123, -0.044, 0.037, 0.05, 0.116, 0.048, s * 0.658);
    batch(hand);
    return { leg, knee, foot, arm, elbow, hand };
  });
  const demo = exhibits ? demonstrations(root) : null;
  function pose(time: number, travel: number, step: number, id: number) {
    const beat = sin(time * 2.7),
      idle = 1 - travel,
      phase = time % 5.9;
    const wave = id < 0 ? 1 - T.MathUtils.smoothstep(phase, 2.4, 3.51) : 0;
    const action = demo?.(id, time, idle) ?? 0;
    hips.position.y = 1.24 + travel * 0.052 * Math.abs(sin(step));
    torso.rotation.set(-0.087 * travel, 0.099 * sin(step) * travel, 0.026 * beat * idle);
    head.rotation.set(
      0.039 * beat,
      0.183 + idle * 0.124 * sin(time * 1.57),
      idle * (0.054 + 0.057 * sin(time * 1.86)),
    );
    eyes.scale.y = 1 - 0.96 * Math.exp(-Math.pow((phase - 3.64) / 0.089, 2));
    limbs.forEach(({ leg, knee, foot, arm, elbow, hand }, i) => {
      const s = i ? 1 : -1,
        swing = s * sin(step) * travel;
      leg.rotation.x = 0.49 * swing;
      leg.rotation.z = s * 0.092 * idle;
      knee.rotation.x = -Math.max(0, s * Math.cos(step)) * 0.649 * travel;
      foot.rotation.x = -leg.rotation.x - knee.rotation.x * 0.58;
      const raise = i ? (wave * (2.26 + 0.182 * sin(time * 8.6)) + action) * idle : 0;
      arm.rotation.set(-swing * 0.49 - 0.12, 0, s * (0.213 + 0.025 * beat + raise * 0.51));
      elbow.rotation.set(-0.176 - 0.096 * beat, 0, s * (0.041 + raise * 0.54));
      hand.rotation.z = raise * 0.175 * sin(time * 8);
    });
  }
  return { root, pose };
}
