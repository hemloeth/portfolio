import * as T from "three";
import { batch, box, disc, group, line, mesh, ring, steel } from "./geometry";
import { lettering } from "./lettering";
import { demonstrations } from "./skills";
import { portrait } from "./portrait";
import { loft, oval } from "./sculpt";
import { makeHand, sneaker } from "./details";

export function createGuide(parent: T.Object3D, halo: T.Texture, exhibits = false) {
  const root = group(parent),
    hips = group(root, 0, 1.68),
    torso = group(hips),
    jacket = group(torso),
    head = group(torso, 0, 1.463);
  const skin = steel(0xac5e3b, 0, 0.63),
    dark = steel(0x111322, 0, 0.76),
    denim = steel(0x242941, 0, 0.66),
    cloth = steel(0xf14a13, 0, 0.57),
    hem = steel(0xab2c0a, 0, 0.65),
    cream = steel(0xffedd3, 0, 0.58),
    zip = steel(0xaaaab1, 0.7, 0.29);
  head.scale.setScalar(0.588);
  const eyes = portrait(head, skin, exhibits);
  disc(jacket, skin, 0, 1.042, 0, 0.143, 0.352);
  loft(
    jacket,
    dark,
    [
      [-0.119, 0.313, 0.206],
      [0.016, 0.373, 0.227],
      [0.337, 0.31, 0.211],
      [0.718, 0.389, 0.243],
      [0.856, 0.398, 0.205],
      [0.987, 0.198, 0.175],
    ],
    0.75,
  );
  oval(jacket, denim, 0, 0.914, -0.118, 0.401, 0.151, 0.267);
  ring(jacket, dark, 0, 0.925, 0, 0.232, 0.076);
  loft(
    jacket,
    dark,
    [
      [-0.062, 0.37, 0.237],
      [0.071, 0.391, 0.235],
    ],
    0.68,
  );
  const patch = group(jacket, 0, 0.672, 0.203);
  lettering(patch, "RA", cream, 0.233, 0.122, 0);
  for (const s of [-1, 1]) {
    const shell = group(jacket);
    loft(
      shell,
      cloth,
      [
        [0.015, 0.107, 0.207, 0, s * 0.267],
        [0.084, 0.114, 0.237, 0, s * 0.276],
        [0.146, 0.13, 0.246, 0, s * 0.276],
        [0.237, 0.117, 0.235, 0, s * 0.266],
        [0.466, 0.121, 0.232, 0, s * 0.259],
        [0.779, 0.144, 0.251, 0, s * 0.288],
        [0.897, 0.144, 0.184, 0, s * 0.279],
        [0.982, 0.097, 0.118, 0, s * 0.21],
      ],
      0.64,
    );
    line(
      shell,
      zip,
      [
        [s * 0.175, 0.888, 0.164],
        [s * 0.161, 0.691, 0.236],
        [s * 0.159, 0.38, 0.216],
        [s * 0.174, 0.081, 0.218],
      ],
      0.007,
    );
    line(
      shell,
      cream,
      [
        [s * 0.143, 0.939, 0.195],
        [s * 0.173, 0.794, 0.256],
        [s * 0.19, 0.527, 0.242],
      ],
      0.01,
    );
    box(shell, zip, s * 0.19, 0.522, 0.241, 0.02, 0.051, 0.024);
    line(
      shell,
      hem,
      [
        [s * 0.355, 0.372, 0.201],
        [s * 0.264, 0.228, 0.252],
        [s * 0.223, 0.183, 0.236],
      ],
      0.021,
    );
  }
  batch(jacket);
  function contact(width: number, depth: number) {
    const plane = mesh(
      root,
      new T.PlaneGeometry(width, depth),
      new T.MeshBasicMaterial({ map: halo, color: 0, transparent: true, depthWrite: false }),
      0,
      0.012,
      0,
    );
    plane.rotation.x = -Math.PI / 2;
    return plane;
  }
  contact(2.36, 1.13).material.opacity = 0.63;
  const limbs = [-1, 1].map((s) => {
    const leg = group(hips, 0.17 * s),
      thigh = group(leg);
    loft(
      thigh,
      denim,
      [
        [-0.843, 0.133, 0.127],
        [-0.758, 0.14, 0.162, 0.014],
        [-0.696, 0.139, 0.153],
        [-0.618, 0.144, 0.141],
        [-0.44, 0.152, 0.181],
        [-0.122, 0.179, 0.214],
        [0.029, 0.172, 0.197],
      ],
      0.81,
    );
    box(thigh, dark, s * 0.143, -0.347, 0.014, 0.063, 0.257, 0.246, 0.03);
    box(thigh, denim, s * 0.166, -0.261, 0.015, 0.044, 0.07, 0.257, 0.016);
    batch(thigh);
    const knee = group(leg, 0, -0.777),
      shin = group(knee);
    loft(
      shin,
      denim,
      [
        [-0.709, 0.114, 0.105],
        [-0.635, 0.143, 0.143],
        [-0.596, 0.127, 0.138, 0.022],
        [-0.534, 0.139, 0.147],
        [-0.488, 0.127, 0.141],
        [-0.227, 0.141, 0.16, -0.018],
        [-0.133, 0.131, 0.133],
        [-0.075, 0.143, 0.148],
        [0.021, 0.136, 0.159],
        [0.081, 0.135, 0.11],
      ],
      0.83,
    );
    disc(shin, dark, 0, -0.647, 0, 0.135, 0.081);
    batch(shin);
    const foot = group(knee, 0, -0.777);
    sneaker(foot, s);
    const shade = contact(0.777, 1.32);
    const arm = group(torso, s * 0.387, 0.83),
      upper = group(arm);
    loft(upper, cloth, [
      [-0.569, 0.121, 0.117],
      [-0.508, 0.146, 0.139],
      [-0.462, 0.127, 0.126],
      [-0.332, 0.14, 0.135],
      [-0.121, 0.156, 0.162],
      [0.034, 0.141, 0.148],
      [0.097, 0.106, 0.11],
      [0.122, 0.038, 0.05],
    ]);
    disc(upper, dark, 0, -0.217, 0, 0.161, 0.084);
    disc(upper, cream, 0, -0.204, 0, 0.163, 0.018);
    batch(upper);
    const elbow = group(arm, 0, -0.518),
      sleeve = group(elbow);
    loft(sleeve, cloth, [
      [-0.442, 0.093, 0.092],
      [-0.384, 0.136, 0.132],
      [-0.342, 0.114, 0.116],
      [-0.272, 0.129, 0.134],
      [-0.145, 0.132, 0.136],
      [-0.083, 0.123, 0.125],
      [-0.034, 0.139, 0.135],
      [0.065, 0.116, 0.114],
    ]);
    disc(sleeve, dark, 0, -0.424, 0, 0.099, 0.106);
    batch(sleeve);
    const hand = group(elbow, 0, -0.534);
    const curl = makeHand(hand, s, skin);
    return { leg, knee, foot, shade, arm, elbow, hand, curl };
  });
  hips.traverse((o) => {
    if (o instanceof T.Mesh) o.castShadow = true;
  });
  const demo = exhibits ? demonstrations(root) : null;
  function pose(time: number, travel: number, step: number, id: number) {
    const beat = Math.sin(time * 2.34),
      idle = 1 - travel,
      phase = time % 6;
    const wave = id < 0 ? 1 - T.MathUtils.smoothstep(phase, 2.47, 3.45) : 0;
    const action = demo?.(id, time, idle) ?? 0;
    hips.position.y = 1.688 + travel * (-0.042 - 0.029 * Math.cos(2 * step));
    torso.rotation.set(0.075 * travel, 0.102 * Math.sin(step) * travel, 0.021 * beat * idle);
    head.rotation.set(
      0.076 + 0.033 * beat,
      0.24 + idle * 0.108 * Math.sin(time * 1.57),
      idle * (0.037 + 0.043 * Math.sin(time * 1.86)),
    );
    eyes.scale.y = 1 - 0.951 * Math.exp(-Math.pow((phase - 3.64) / 0.089, 2));
    limbs.forEach(({ leg, knee, foot, shade, arm, elbow, hand, curl }, i) => {
      const s = i ? 1 : -1,
        swing = s * Math.sin(step) * travel;
      // Solve a two-link leg against a foot target. Only the returning foot lifts.
      const lift = Math.max(0, s * Math.cos(step)) ** 1.65 * travel;
      const stride = 0.354 * swing + 0.043 * s * idle;
      const reach = hips.position.y - 0.162 - lift * 0.194;
      const bend = Math.acos(Math.min(1, Math.hypot(reach, stride) / 1.554));
      leg.rotation.x = -Math.atan2(stride, reach) - bend;
      leg.rotation.z = s * 0.063 * idle;
      knee.rotation.x = 2 * bend;
      foot.rotation.x = -leg.rotation.x - knee.rotation.x + 0.239 * lift - 0.071 * swing;
      shade.position.set(s * (0.17 + 0.099 * idle), 0.014, stride + 0.114);
      shade.material.opacity = 0.92 - 0.69 * lift;
      const raise = i ? (wave * (2.18 + 0.104 * Math.sin(time * 7.5)) + action) * idle : 0;
      arm.rotation.set(0.411 * swing - 0.066, 0, s * (0.108 + 0.021 * beat + raise * 0.418));
      elbow.rotation.set(-0.247 - 0.11 * beat, 0, s * (0.036 + raise * 0.687));
      hand.rotation.set(
        -0.06,
        s * (-1.31 + Math.min(1, raise) * 1.39),
        raise * 0.113 * Math.sin(time * 7),
      );
      curl(Math.min(1, raise * 0.611), time);
    });
  }
  return { root, pose };
}

// The floor only catches the soft shadow. Contact patches keep each planted sole grounded.
export function shadowFloor(scene: T.Scene) {
  const light = new T.DirectionalLight(0xffe2cb, 1.55);
  light.position.set(-3.6, 7, 4);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -3.5,
    right: 3.5,
    bottom: -3.5,
    top: 3.5,
    near: 0.5,
    far: 17,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.set(512, 512);
  light.shadow.normalBias = 0.018;
  light.shadow.radius = 3;
  scene.add(light);
  const floor = mesh(
    scene,
    new T.PlaneGeometry(15, 15),
    new T.ShadowMaterial({ opacity: 0.39, depthWrite: false }),
    0,
    0.005,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return light;
}
