import * as T from "three";
import { batch, disc, group, mesh, ring, steel } from "./geometry";
import { demonstrations } from "./skills";
import { portrait } from "./portrait";
import { loft, oval, sweep } from "./sculpt";
import { makeHand, sneaker } from "./details";

export function createGuide(parent: T.Object3D, halo: T.Texture, exhibits = false) {
  const root = group(parent),
    hips = group(root, 0, 1.68),
    torso = group(hips),
    jacket = group(torso),
    head = group(torso, 0, 1.463);
  const skin = steel(0xf4b088, 0, 0.63),
    denim = steel(0x543626, 0, 0.66),
    cloth = steel(0xffb000, 0, 0.57),
    hem = steel(0xea8706, 0, 0.65),
    cream = steel(0xe7ded2, 0, 0.58),
    zip = steel(0xaaaab1, 0.7, 0.29);
  head.scale.set(0.589, 0.638, 0.602);
  head.position.y = 1.577;
  root.name = "RA_Guide";
  hips.name = "Pelvis";
  torso.name = "Chest";
  head.name = "Head";
  const eyes = portrait(head, skin, exhibits);
  eyes.name = "Blink";
  disc(jacket, skin, 0, 1.06, 0, 0.112, 0.438);
  loft(
    jacket,
    cream,
    [
      [-0.011, 0.327, 0.242],
      [0.016, 0.336, 0.24],
      [0.337, 0.3, 0.18],
      [0.718, 0.338, 0.201],
      [0.856, 0.335, 0.194],
      [0.987, 0.198, 0.175],
    ],
    0.75,
  );
  // A single back spans both side seams. Keep its front edge behind the shirt.
  loft(
    jacket,
    cloth,
    [
      [-0.169, 0.344, 0.121, -0.143],
      [-0.152, 0.361, 0.137, -0.145],
      [0.04, 0.352, 0.142, -0.145],
      [0.34, 0.316, 0.135, -0.131],
      [0.665, 0.351, 0.151, -0.143],
      [0.832, 0.373, 0.137, -0.126],
      [0.912, 0.352, 0.131, -0.113],
      [0.986, 0.248, 0.116, -0.099],
    ],
    0.66,
    48,
  );
  // Folded hood resting on the shoulder blades.
  loft(
    jacket,
    cloth,
    [
      [0.644, 0.04, 0.023, -0.278],
      [0.69, 0.166, 0.057, -0.289],
      [0.784, 0.274, 0.089, -0.282],
      [0.93, 0.346, 0.122, -0.236],
      [1.047, 0.318, 0.129, -0.19],
      [1.092, 0.258, 0.084, -0.168],
    ],
    0.85,
    40,
  );
  ring(jacket, cream, 0, 0.944, 0, 0.176, 0.022);
  loft(
    jacket,
    denim,
    [
      [-0.184, 0.269, 0.168],
      [-0.124, 0.337, 0.216],
      [-0.015, 0.334, 0.226],
    ],
    0.8,
  );
  for (const s of [-1, 1]) {
    loft(
      jacket,
      cloth,
      [
        [-0.169, 0.111, 0.231, 0, s * 0.272],
        [-0.152, 0.12, 0.244, 0, s * 0.272],
        [0.04, 0.112, 0.246, 0, s * 0.268],
        [0.34, 0.104, 0.229, 0, s * 0.238],
        [0.665, 0.132, 0.257, 0, s * 0.25],
        [0.832, 0.147, 0.221, 0, s * 0.261],
        [0.912, 0.139, 0.184, 0, s * 0.244],
        [0.986, 0.079, 0.142, 0, s * 0.196],
      ],
      0.61,
      40,
    );
    sweep(
      jacket,
      cloth,
      [
        [s * 0.143, 0.746, 0.177],
        [s * 0.193, 0.941, 0.184],
        [s * 0.309, 1.01, 0.052],
        [s * 0.242, 1.056, -0.155],
        [-s * 0.048, 1.084, -0.249],
      ],
      [0.008, 0.074, 0.107, 0.104, 0.094],
      26,
      18,
    );
    oval(jacket, zip, s * 0.214, -0.119, 0.244, 0.014, 0.016, 0.009);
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
    disc(shin, denim, 0, -0.647, 0, 0.135, 0.081);
    shin.scale.x = 1.01;
    batch(shin);
    const foot = group(knee, 0, -0.777);
    sneaker(foot, s);
    foot.scale.set(1, 1, 0.972);
    const shade = contact(0.777, 1.32);
    const arm = group(torso, s * 0.408, 0.83),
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
    disc(sleeve, hem, 0, -0.424, 0, 0.099, 0.106);
    batch(sleeve);
    const hand = group(elbow, 0, -0.534);
    const curl = makeHand(hand, s, skin);
    return { leg, knee, foot, shade, arm, elbow, hand, curl };
  });
  hips.traverse((o) => {
    if (o instanceof T.Mesh) o.castShadow = true;
  });
  const demo = exhibits ? demonstrations(root) : null;
  function pose(time: number, travel: number, step: number, id: number, atStop = 1) {
    const beat = Math.sin(time * 2.34),
      idle = 1 - travel,
      phase = time % 6;
    const wave = id === -1 ? 1 - T.MathUtils.smoothstep(phase, 2.47, 3.45) : 0;
    const action = (demo?.(id, time, idle * atStop) ?? 0) * atStop;
    // Sync body language with the nine prop animations, in project order.
    const gesture = demo ? idle * atStop : 0;
    const pulse = Math.sin(time * 4);
    const scan = Math.sin(time * 3);
    const turn = Math.sin(time * 2);
    const throwBeat = Math.pow(turn, 6);
    const mail = (time * 0.45) % 1;
    const wrist =
      gesture *
      [
        0.41 * pulse,
        -0.54 * throwBeat,
        0.34 * scan,
        0.67 * turn,
        -0.45 * Math.cos(time * 5),
        0.85 * Math.sin(time * 1.3),
        0.32 * pulse,
        0.65 * mail,
        0.28 * scan,
      ][Math.max(0, id)];
    const reachOut =
      gesture *
      [
        0.13 * pulse,
        0.52 * throwBeat,
        0.22 * scan,
        0.12 * turn,
        0.33 * ((time * 0.42) % 1),
        0.22,
        0.48 * Math.max(0, pulse),
        0.42 * mail,
        0.12 * Math.cos(time * 3),
      ][Math.max(0, id)];
    hips.position.x = -0.034 * Math.cos(step) * travel;
    hips.rotation.y = -0.084 * Math.sin(step) * travel;
    hips.position.y = 1.688 + travel * (-0.042 - 0.029 * Math.cos(2 * step));
    torso.rotation.set(
      0.075 * travel,
      0.203 * Math.sin(step) * travel + reachOut * 0.38,
      0.021 * beat * idle,
    );
    head.rotation.set(
      0.048 + 0.025 * beat,
      gesture * (0.21 + 0.17 * scan) + 0.218 * idle + idle * 0.074 * Math.sin(time * 1.57),
      idle * (0.037 + 0.043 * Math.sin(time * 1.86)),
    );
    eyes.scale.y = 1 - 0.951 * Math.exp(-Math.pow((phase - 3.64) / 0.089, 2));
    limbs.forEach(({ leg, knee, foot, shade, arm, elbow, hand, curl }, i) => {
      const s = i ? 1 : -1,
        swing = s * Math.sin(step) * travel;
      // Solve a two-link leg against a foot target. Only the returning foot lifts.
      const lift = Math.max(0, s * Math.cos(step)) ** 1.65 * travel;
      const stride = 0.354 * swing + 0.043 * s * idle;
      const reach = hips.position.y - 0.162 - lift * 0.158;
      const bend = Math.acos(Math.min(1, Math.hypot(reach, stride) / 1.554));
      leg.rotation.x = -Math.atan2(stride, reach) - bend;
      leg.rotation.z = s * 0.063 * idle;
      knee.rotation.x = 2 * bend;
      foot.rotation.x = -leg.rotation.x - knee.rotation.x + 0.334 * lift - 0.071 * swing;
      shade.position.set(s * (0.17 + 0.099 * idle), 0.014, stride + 0.114);
      shade.material.opacity = 0.92 - 0.69 * lift;
      const raise = i ? (wave * (2.18 + 0.104 * Math.sin(time * 7.5)) + action) * idle : 0;
      arm.rotation.set(
        0.49 * swing - 0.066 - (i ? reachOut : 0),
        0,
        s * (0.108 + 0.021 * beat + raise * 0.418),
      );
      elbow.rotation.set(
        -0.247 - 0.11 * beat - (!i && (id === 3 || id === 5) ? gesture * (0.71 + 0.24 * turn) : 0),
        0,
        s * (0.036 + raise * 0.687),
      );
      hand.rotation.set(
        -0.06,
        s * (-1.31 + Math.min(1, raise) * 1.39),
        raise * 0.113 * Math.sin(time * 7) + (i ? wrist : 0),
      );
      curl(Math.min(1, raise * 0.611), time);
    });
  }
  return { root, pose, head, hips, limbs };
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
    new T.ShadowMaterial({ opacity: 0.19, depthWrite: false }),
    0,
    0.005,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return light;
}
