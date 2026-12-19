import * as T from "three";
import { rooms } from "./path";
import { artwork, projects } from "@/data/projects";
import {
  batch,
  box,
  disc,
  glow,
  group,
  line,
  lit,
  mesh,
  steel,
  ring,
  textPanel,
  type Point,
} from "./geometry";

const orange = 0xff6526,
  green = 0xd4fc36;
const rightAngle = Math.PI / 2;

export function buildRooms(scene: T.Scene, noise: T.Texture, halo: T.Texture, maps: T.Texture[]) {
  const building = group(scene);
  const film = group(building);
  const sport = group(building, 18, 0, -4, -rightAngle);
  const concrete = new T.MeshStandardMaterial({
    map: noise,
    bumpMap: noise,
    bumpScale: 0.035,
    color: 0x52535a,
    roughness: 0.8,
  });
  const graphite = steel(0x16191f, 0.41, 0.52),
    trim = steel(0x43454c, 0.72, 0.36),
    inset = steel(0x090b0f, 0.35, 0.56);
  const cold = lit(0xfaffff),
    warm = lit(0xffb677),
    fire = lit(orange),
    lime = lit(green);

  function wall(parent: T.Group, x: number, z: number, yaw: number, count: number, w: number) {
    const g = group(parent, x, 0, z, yaw);
    box(g, inset, 0, 3.5, -0.15, count * w, 7, 0.2);
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * w;
      for (let j = 0; j < 2; j++) {
        box(g, concrete, x, 1.75 + j * 3.5, -0.029, w - 0.015, 3.49, 0.059);
        for (const dx of [-1, 1])
          for (const y of [0.21, 3.29])
            disc(g, graphite, x + dx * (w / 2 - 0.18), y + j * 3.5, 0.003, 0.024, 0.006, "z", 8);
      }
    }
    box(g, graphite, 0, 0.126, 0.07, count * w, 0.252, 0.14);
    box(g, trim, 0, 0.26, 0.08, count * w, 0.023, 0.16);
    box(g, inset, 0, 6.77, 0.17, count * w, 0.46, 0.34);
    return g;
  }
  const front = wall(film, -1.25, -6.88, 0, 7, 2);
  wall(film, -8.25, 1.12, rightAngle, 8, 2);
  wall(film, -1.25, 9.12, Math.PI, 7, 2);
  wall(film, 5.75, 4.13, -rightAngle, 5, 2);
  wall(sport, 0, -2.76, 0, 9, 2);

  wall(sport, -9, 3.62, rightAngle, 6, 2.13);
  wall(sport, -5.9, 9.95, Math.PI, 3, 2.075);
  wall(sport, 5.93, 9.95, Math.PI, 3, 2.052);

  function ceiling(parent: T.Group, offset: number, w: number, depth: number, isFilm: boolean) {
    box(parent, inset, 0, 7, offset, w, 0.24, depth);
    for (let i = 0; i < depth; i++) {
      box(parent, graphite, 0, 6.78, offset - depth * 0.5 + i + 0.48, w, 0.26, 0.15);
    }
    for (const x of [-6, -3, 0, 3, 6]) {
      box(parent, trim, x, 6.52, offset, 0.095, 0.18, depth);
      box(parent, inset, x, 6.41, offset, 0.2, 0.14, depth);
      for (let i = 0; i < 4; i++) {
        const z = offset - depth / 2 + ((i + 0.5) * depth) / 4;
        box(parent, isFilm ? warm : cold, x, 6.327, z, 0.068, 0.028, depth / 4 - 0.68);
      }
    }
  }
  ceiling(film, 1.1, 17, 16, true);
  ceiling(sport, 3.6, 18, 13, false);

  function poster(parent: T.Group, id: number, x: number, y: number, z: number, h: number) {
    const w = h * 0.8;
    const g = group(parent, x, y, z);
    const tint = new T.Color(projects[id].light).getHex(),
      paint = lit(tint);
    glow(g, halo, tint, 0.83, 0, 0.04, 0.016, w * 2.75, h * 2.52);
    box(g, graphite, 0, 0, 0.106, w + 0.32, h + 0.32, 0.16);
    box(g, paint, 0, 0, 0.19, w + 0.268, h + 0.268, 0.036);
    box(g, inset, 0, 0, 0.247, w + 0.248, h + 0.248, 0.12);
    box(g, trim, 0, 0, 0.317, w + 0.112, h + 0.112, 0.036);
    const image = mesh(
      g,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: maps[id], toneMapped: false }),
      0,
      0,
      0.34,
    );
    image.userData.dynamic = true;
    image.userData.exhibit = id;
    for (const s of [-1, 1]) {
      const cable = x + s * w * 0.42;
      box(parent, trim, cable, 6.48, z + 0.45, 0.15, 0.19, 1.12);
      const can = disc(parent, graphite, cable, 6.16, z + 0.88, 0.158, 0.445);
      can.rotation.x = 0.16;
      disc(parent, cold, cable, 5.936, z + 0.845, 0.112, 0.03);
      glow(parent, halo, id ? 0xefffff : 0xffc390, 0.6, cable, 5.941, z + 1, 0.94, 0.82);
    }
    return image;
  }

  const one = poster(film, 0, -0.05, 3.01, -6.847, 4.64);
  const two = poster(sport, 1, -3.54, 2.99, -2.739, 4.26);

  function sign(room: T.Group, x: number, z: number, id: number) {
    const g = group(room, x, 0, z);
    const color = projects[id].light;
    textPanel(g, String(id + 1).padStart(2, "0"), "#d1d0c9", 0, 3.95, 0.014, 2.02, 1.886, true);
    textPanel(
      g,
      projects[id].department.toUpperCase().split("").join(" "),
      "#f9f5e8",
      0,
      2.96,
      0.018,
      1.92,
      0.126,
    );
    box(g, lit(new T.Color(color).getHex()), 0, 2.66, 0, 1.858, 0.019, 0.028);
    textPanel(
      g,
      projects[id].title.toUpperCase().split("").join(" ") + "   /   CONCEPT",
      color,
      0,
      2.44,
      0.02,
      1.85,
      0.107,
    );
  }
  sign(film, -3.82, -6.848, 0);
  sign(sport, 5.795, -2.724, 1);
  for (let i = 0; i < 18; i++) {
    box(film, graphite, 2.42 + i * 0.167, 3.32, -6.744, 0.091, 6.54, 0.241);
    box(sport, graphite, -8.828 + i * 0.164, 3.32, -2.63, 0.092, 6.54, 0.22);
  }
  for (const side of [-1, 1]) {
    box(front, fire, 1.2 + side * 2.21, 3.346, 0.13, 0.028, 6.26, 0.069);
    for (let k = 0; k < 3; k++)
      box(sport, lime, side * (7.2 + k * 0.257), 3.33, -2.591, 0.047, 6.43, 0.09);
  }
  // Extruded structural uprights break up the view as the camera passes.
  for (const side of [-1, 1])
    for (const z of [-4.66, 0.28, 4.17]) {
      const x = side < 0 ? -6.62 : 5.143;
      if (side > 0 && z < 0) continue;
      box(film, graphite, x, 3.346, z, 0.77, 6.69, 0.78);
      box(film, trim, x, 3.33, z + 0.399, 0.714, 6.66, 0.036);
      box(film, fire, x - side * 0.34, 3.346, z + 0.43, 0.042, 6.42, 0.05);
      box(film, inset, x, 3.33, z + 0.44, 0.483, 6.66, 0.046);
      glow(film, halo, orange, 0.4, x - side * 0.35, 3.3, z + 0.482, 0.58, 9.22);
    }
  for (let j = 0; j < 10; j++) {
    const g = group(sport, -0.93 + j * 0.54, 0, -2.534);
    box(g, trim, 0, 3.46, 0, 0.191, 6.44, 0.177);
    box(g, j % 3 === 0 ? lime : graphite, 0, 3.46, 0.104, 0.034, 6.33, 0.052);
  }
  // Real passage through the right-hand wall.
  wall(building, 6.9, -6.88, 0, 2, 1.16);
  wall(building, 6.9, -1.01, Math.PI, 2, 1.16);
  box(building, graphite, 6.903, 6, -3.966, 2.42, 2.294, 5.93);
  for (let k = 0; k < 5; k++) {
    const portal = group(building, 5.54 + k * 0.64, 0, -3.96, -rightAngle);
    const light = [fire, warm, cold, cold, lime][k];
    for (const s of [-1, 1]) {
      box(portal, graphite, s * 2.632, 2.55, 0, 0.499, 5.1, 0.408);
      box(portal, light, s * 2.371, 2.343, 0, 0.027, 4.686, 0.095);
      box(portal, light, s * 2.389, 2.343, 0.217, 0.026, 4.69, 0.032);
      glow(portal, halo, k > 2 ? green : orange, 0.39, s * 2.385, 2.343, 0.24, 0.492, 7);
    }
    box(portal, graphite, 0, 5, 0, 5.74, 0.625, 0.419);
    box(portal, light, 0, 4.684, 0, 4.782, 0.021, 0.093);
    box(portal, light, 0, 4.684, 0.224, 4.782, 0.033, 0.021);
  }
  textPanel(
    building,
    "0 2   /   S T R Y D E     →",
    "#fbffe8",
    5.276,
    5.358,
    -3.96,
    3.9,
    0.29,
  ).rotation.y = -rightAngle;
  // Follow the inlaid brass and light lines around the same bend as the camera.
  const path: Point[] = [
    [-2.94, 0.008, 6],
    [-2.94, 0.008, 1],
    [-2.56, 0.008, -2.13],
    [-1.55, 0.008, -3.74],
    [0.39, 0.008, -4.82],
    [3.55, 0.008, -5.425],
    [7, 0.008, -5.425],
  ];
  line(building, fire, path, 0.019, 96);
  line(
    building,
    trim,
    path.map(([x, y, z]) => [x - 0.08, y, z - 0.045]),
    0.026,
    96,
  );
  line(
    building,
    lime,
    [
      [7, 0.012, -5.425],
      [11, 0.012, -5.425],
      [13.92, 0.012, -5.225],
      [15.51, 0.012, -4.12],
    ],
    0.021,
    48,
  );
  for (const s of [-1, 1]) {
    box(building, s === 1 ? lime : fire, 6.89, 0.012, -3.962 + s * 2.034, 3.35, 0.022, 0.045);
    box(sport, lime, s * 8.56, 0.042, 3, 0.04, 0.084, 12.85);
  }
  function doorway(parent: T.Group, side: number, id: number) {
    const door = group(parent, side * 9, 0, 3.6, -side * rightAngle);
    const lights = [projects[id].light, "#fff6e8", projects[id + 1].light];
    for (const end of [-1, 1]) {
      box(door, concrete, end * 5.946, 3.5, 0, 6.07, 7, 0.25);
      box(door, graphite, end * 2.87, 2.613, -1.4, 0.206, 5.23, 2.82);
      box(door, trim, end * 2.211, 0.004, -1.4, 0.068, 0.009, 3.2);
    }
    box(door, graphite, 0, 6.018, -1.4, 6.02, 2.1, 2.86);
    for (let k = 0; k < 5; k++) {
      const frame = group(door, 0, 0, 0.1 - k * 0.743);
      const tint = new T.Color(lights[k < 2 ? 0 : k === 2 ? 1 : 2]).getHex();
      const lighting = lit(tint);
      for (const s of [-1, 1]) {
        box(frame, graphite, s * 2.664, 2.512, 0, 0.422, 5.05, 0.36);
        box(frame, lighting, s * 2.449, 2.385, 0.061, 0.05, 4.782, 0.249);
        box(frame, lighting, s * 2.468, 2.385, 0.193, 0.05, 4.78, 0.03);
        glow(frame, halo, tint, 0.432, s * 2.436, 2.351, 0.25, 0.68, 7.12);
      }
      box(frame, graphite, 0, 4.956, 0, 5.754, 0.407, 0.372);
      box(frame, lighting, 0, 4.759, 0.124, 4.935, 0.051, 0.153);
    }
    const sign =
      String(id + 2).padStart(2, "0") +
      "  /  " +
      projects[id + 1].title.toUpperCase().split("").join(" ") +
      "   →";
    textPanel(door, sign, "#fbffe8", 0, 5.466, 0.249, 3.84, 0.25);
    const edge = lit(new T.Color(projects[id].light).getHex());
    line(
      parent,
      edge,
      [
        [side * 3.22, 0.014, 0.66],
        [side * 4.68, 0.014, 1.56],
        [side * 5.85, 0.014, 2.15],
        [side * 10.45, 0.014, 2.15],
      ],
      0.019,
      32,
    );
  }
  doorway(sport, 1, 1);
  batch(building);
  const roomsBuilt = [building, sport];
  const posters = [one, two];
  for (let id = 2; id < rooms.length; id++) {
    const { side, origin, yaw } = rooms[id];
    const room = group(scene, origin.x, 0, origin.z, yaw);
    const tint = new T.Color(projects[id].light).getHex();
    const edge = lit(tint);
    roomsBuilt.push(room);
    wall(room, 0, -2.76, 0, 9, 2);
    wall(room, -side * 9, 3.62, side * rightAngle, 6, 2.13);
    if (id === rooms.length - 1) wall(room, side * 9, 3.62, -side * rightAngle, 6, 2.13);
    else doorway(room, side, id);
    wall(room, -5.95, 9.95, Math.PI, 3, 2.04);
    wall(room, 5.95, 9.95, Math.PI, 3, 2.04);
    ceiling(room, 3.6, 18, 13, id === 2 || id === 5);
    sign(room, 5.795 * side, -2.724, id);
    posters.push(poster(room, id, -3.54 * side, 2.99, -2.739, 4.26));
    const mount = group(room, 0.93 * side, 0, 0.62);
    const amber = id === 2 || id === 5;
    const circular = id % 2 === 0;
    const body = steel(amber ? 0x361e17 : 0x171a22, 0.36, 0.41);
    if (circular) {
      disc(mount, graphite, 0, 0.114, 0, 2.36, 0.228);
      disc(mount, edge, 0, 0.244, 0, 2.264, 0.035);
      disc(mount, body, 0, 0.401, 0, 2.25, 0.271);
      ring(mount, edge, 0, 0.553, 0, 2.123, 0.014);
      for (const r of [2.221, 2.365]) {
        ring(mount, graphite, 0, 4.962, 0, r, 0.062);
        ring(mount, r < 2.3 ? edge : cold, 0, 4.924, 0, r, 0.034);
      }
      for (const k of [-1, 1]) disc(mount, trim, k * 2.24, 5.87, 0, 0.017, 1.85, "y", 8);
    } else {
      box(mount, graphite, 0, 0.14, 0, 4.12, 0.28, 3.313, 0.09);
      box(mount, edge, 0, 0.29, 0, 4, 0.042, 3.212);
      box(mount, body, 0, 0.437, 0, 4.12, 0.253, 3.313, 0.067);
      const canopy = group(mount, 0, 4.98, 0, 0.15);
      for (const s of [-1, 1]) {
        box(canopy, edge, 0, 0, s * 1.87, 4.016, 0.054, 0.054);
        box(canopy, cold, s * 1.98, 0, 0, 0.054, 0.054, 3.75);
        for (const e of [-1, 1]) disc(canopy, trim, e * 1.98, 1, s * 1.87, 0.019, 2.04, "y", 8);
      }
    }
    // Vary the architecture behind the object to fit each campaign.
    const decor = group(room, 0.94 * side, 0, -2.548);
    if (id === 4 || id === 7) {
      for (let n = 0; n < 5; n++)
        ring(
          decor,
          n % 2 ? trim : edge,
          0,
          2.91,
          0.124,
          1.984 + n * 0.237,
          n === 0 ? 0.054 : 0.018,
          "z",
        );
    } else if (id === 2) {
      for (let k = -1; k <= 1; k++) {
        const arch = group(decor, k * 1.754, 0, 0);
        mesh(arch, new T.TorusGeometry(0.864, 0.045, 8, 48, Math.PI), edge, 0, 3.933, 0.08);
        for (const s of [-1, 1]) box(arch, edge, s * 0.864, 2.006, 0.08, 0.065, 3.872, 0.082);
      }
    } else {
      for (let j = -8; j <= 8; j++) {
        const h = id === 8 ? 1.2 + (j + 8) * 0.306 + 0.337 * Math.sin(j * 2) : 6.29;
        const fin = box(decor, graphite, j * 0.315, h / 2, 0.05, 0.149, h, 0.171);
        if (id === 5) fin.rotation.z = -0.23;
        if (j % 4 === 0 || id === 8) {
          const led = box(decor, edge, j * 0.315, h / 2, 0.149, id === 8 ? 0.079 : 0.041, h, 0.04);
          led.rotation.z = fin.rotation.z;
        }
      }
    }
    for (const x of [-7.205, 7.205]) {
      box(room, edge, x, 3.32, -2.65, 0.049, 6.42, 0.123);
      glow(room, halo, tint, 0.46, x, 3.22, -2.42, 1.8, 8.6);
    }
    line(
      room,
      edge,
      [
        [-1.45 * side, 0.012, 11.41],
        [-1.45 * side, 0.012, 7.77],
        [-1.64 * side, 0.012, 4.87],
        [-1.44 * side, 0.012, 2.84],
        [-0.41 * side, 0.012, 2.424],
      ],
      0.02,
      48,
    );
    batch(room);
  }
  const lamps: [number, number, number, number, number, number][] = [
    [-0.1, 3.55, -5.86, orange, 11, 5.7],
    [-4.48, 5.16, -5.22, 0xffd5af, 6, 5.34],
    [4.23, 2.66, -5.84, 0xff4d12, 12, 5],
    [7.61, 3.43, -3.96, 0xffefd9, 8, 5],
    [19.269, 3.1, -7.36, green, 13, 6],
    [19.32, 4.39, 1.263, 0xcae8ff, 9, 5],
    [15.338, 3.782, -1.61, green, 12, 6.27],
  ];
  const lights: T.PointLight[] = [];
  for (const [x, y, z, c, p, r] of lamps) {
    const lamp = new T.PointLight(c, p, r, 1.75);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    lights.push(lamp);
  }
  return { roomsBuilt, posters, lamps, lights };
}

export async function loadPrints() {
  const loader = new T.TextureLoader();
  return Promise.all(
    projects.map(async (p) => {
      const map = await loader.loadAsync(artwork(p));
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      return map;
    }),
  );
}
