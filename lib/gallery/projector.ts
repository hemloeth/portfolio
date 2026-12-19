import * as T from "three";
import { batch, box, disc, glow, group, line, lit, mesh, ring, steel, textPanel } from "./geometry";

function reel(
  parent: T.Group,
  x: number,
  y: number,
  metal: T.Material,
  black: T.Material,
  brass: T.Material,
) {
  const rotor = group(parent, x, y, 0.16);
  // Cut the windows through both reel flanges so the spool and axle show through.
  const plate = new T.Shape();
  plate.absarc(0, 0, 0.607, 0, Math.PI * 2, false);
  for (let k = 0; k < 6; k++) {
    const theta = (k * Math.PI) / 3;
    const cut = new T.Path();
    cut.absarc(Math.cos(theta) * 0.38, Math.sin(theta) * 0.38, 0.143, 0, Math.PI * 2, true);
    plate.holes.push(cut);
  }
  for (const z of [-0.11, 0.11]) {
    mesh(
      rotor,
      new T.ExtrudeGeometry(plate, {
        depth: 0.019,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 2,
        curveSegments: 24,
      }),
      metal,
      0,
      0,
      z,
    );
    ring(rotor, brass, 0, 0, z + 0.021, 0.58, 0.009, "z");
  }
  disc(rotor, black, 0, 0, 0, 0.52, 0.18, "z");
  for (let i = 1; i < 10; i++) ring(rotor, brass, 0, 0, 0.092, 0.2 + i * 0.034, 0.003, "z");
  disc(rotor, black, 0, 0, 0.14, 0.15, 0.06, "z");
  disc(rotor, brass, 0, 0, 0.18, 0.09, 0.06, "z");
  disc(rotor, metal, 0, 0, 0.225, 0.047, 0.053, "z");
  box(rotor, black, 0, 0, 0.256, 0.07, 0.011, 0.005);
  batch(rotor);
  return rotor;
}

export function projector(scene: T.Scene, halo: T.Texture) {
  const stand = group(scene, 2.93, 0, -2.62);
  const dark = steel(0x17191e, 0.74, 0.29),
    black = steel(0x08090c, 0.54, 0.42);
  const metal = steel(0xb9c1cb, 0.83, 0.27),
    copper = steel(0xb46c3f, 0.75, 0.29);
  const light = lit(0xff7838);
  disc(stand, black, 0, 0.074, 0, 1.31, 0.148);
  disc(stand, light, 0, 0.155, 0, 1.225, 0.024);
  disc(stand, dark, 0, 0.58, 0, 1.186, 0.832);
  for (let i = 0; i < 88; i++) {
    const a = (i * 2 * Math.PI) / 88;
    const fin = box(stand, black, Math.cos(a) * 1.19, 0.58, Math.sin(a) * 1.19, 0.058, 0.8, 0.04);
    fin.rotation.y = -a;
  }
  disc(stand, copper, 0, 1, 0, 1.21, 0.038);
  disc(stand, dark, 0, 1.06, 0, 1.24, 0.09);
  ring(stand, light, 0, 1.113, 0, 1.113, 0.012);
  const camera = group(stand, 0, 1.12, 0, -0.93);
  box(camera, black, 0, 0.07, 0, 1.25, 0.14, 0.73, 0.055);
  box(camera, metal, 0, 0.17, 0, 0.89, 0.08, 0.61, 0.03);
  box(camera, dark, 0, 0.29, 0, 0.62, 0.22, 0.57, 0.045);
  box(camera, dark, 0, 0.82, 0, 1.63, 0.96, 0.82, 0.104);
  box(camera, metal, 0.04, 0.82, 0.402, 1.415, 0.802, 0.045, 0.06);
  box(camera, black, 0.04, 0.82, 0.433, 1.36, 0.747, 0.046, 0.045);
  box(camera, copper, -0.28, 0.82, 0.461, 0.52, 0.28, 0.017, 0.019);
  textPanel(camera, "RA · 35", "#fff7d7", -0.28, 0.82, 0.477, 0.437, 0.117, true);
  for (let i = 0; i < 11; i++) box(camera, metal, 0.378, 0.58 + i * 0.048, 0.465, 0.36, 0.016, 0.026);
  for (const x of [-0.556, 0.636])
    for (const y of [0.53, 1.115]) disc(camera, metal, x, y, 0.464, 0.028, 0.028, "z", 12);
  for (const side of [-1, 1]) {
    const brace = box(camera, metal, side * 0.46, 1.61, -0.03, 0.137, 1.19, 0.11, 0.027);
    brace.rotation.z = -side * 0.4;
    disc(camera, copper, side * 0.35, 1.245, 0.48, 0.107, 0.068, "z");
    disc(camera, dark, side * 0.35, 1.245, 0.534, 0.068, 0.063, "z");
    line(
      camera,
      black,
      [
        [side * 0.94, 1.71, 0.18],
        [side * 0.72, 1.35, 0.19],
        [side * 0.37, 1.155, 0.51],
      ],
      0.019,
    );
  }
  // Focus barrel, iris, warm lamp and lens hood.
  disc(camera, black, -0.852, 0.812, 0, 0.382, 0.174, "x");
  disc(camera, metal, -1.052, 0.812, 0, 0.303, 0.32, "x");
  for (let i = 0; i < 10; i++) disc(camera, dark, -0.93 - 0.029 * i, 0.812, 0, 0.318, 0.022, "x");
  disc(camera, copper, -1.23, 0.812, 0, 0.337, 0.044, "x");
  disc(camera, black, -1.308, 0.812, 0, 0.36, 0.119, "x");
  disc(camera, light, -1.375, 0.812, 0, 0.286, 0.014, "x");
  disc(camera, lit(0xffedbe), -1.39, 0.812, 0, 0.223, 0.017, "x");
  const flare = glow(camera, halo, 0xff7133, 0.95, -1.41, 0.812, 0, 2.16, 2.16);
  flare.rotation.y = -Math.PI / 2;
  const lens = new T.SpotLight(0xff8c42, 40, 13, 0.31, 0.52, 1.6);
  lens.position.set(-1.42, 0.812, 0);
  lens.target.position.set(-6, 1.74, 0);
  camera.add(lens, lens.target);
  const beam = new T.ShaderMaterial({
    uniforms: {},
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 pos;void main(){pos=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 pos;void main(){float edge=pow(sin(pos.y*3.14159),1.9);gl_FragColor=vec4(1.,.43,.12,.32*edge*pow(1.-pos.x,2.));}`,
  });
  const rays = new T.PlaneGeometry(5.22, 1.7, 1, 1);
  const a = rays.attributes.position;
  for (let i = 0; i < a.count; i++) if (a.getX(i) < 0) a.setY(i, 0.305 * Math.sign(a.getY(i)));
  const shaft = mesh(camera, rays, beam, -3.99, 1.25, 0.01);
  shaft.rotation.y = Math.PI;
  shaft.rotation.z = 0.17;
  batch(stand);
  const reels = [
    reel(camera, -0.675, 2.132, metal, black, copper),
    reel(camera, 0.675, 2.132, metal, black, copper),
  ];
  const lamp = new T.PointLight(0xffad76, 5, 4);
  lamp.position.set(2.8, 3.95, -1.6);
  scene.add(lamp);
  return { stand, reels };
}
