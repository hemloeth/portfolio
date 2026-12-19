import * as T from "three";
import { batch, box, disc, glow, group, lit, mesh, ring, steel } from "./geometry";
import { pilot } from "./guide";
import { projects } from "@/data/projects";

// Nine independent, pickable instruments around the entrance aperture.
function symbol(parent: T.Group, i: number, m: T.Material) {
  const g = group(parent, 0, 0, 0.14);
  const stroke = (x: number, y: number, w: number, h: number, a = 0) => {
    box(g, m, x, y, 0, w, h, 0.072, 0.022).rotation.z = a;
  };
  const circle = (x: number, y: number, r: number) => ring(g, m, x, y, 0, r, 0.033, "z");
  const dot = (x: number, y: number) => disc(g, m, x, y, 0, 0.068, 0.09, "z", 24);
  switch (i) {
    case 0:
      dot(-0.17, 0);
      dot(0.15, 0.16);
      dot(0.15, -0.16);
      stroke(0, 0.08, 0.33, 0.053, 0.46);
      stroke(0, -0.08, 0.33, 0.053, -0.46);
      break;
    case 1:
      circle(0, 0, 0.21);
      circle(0, 0, 0.1);
      stroke(0.126, 0.126, 0.33, 0.047, 0.785);
      break;
    case 2:
      circle(-0.05, 0.05, 0.154);
      stroke(0.145, -0.145, 0.22, 0.07, -0.785);
      break;
    case 3:
      for (const a of [-1, 1])
        for (const b of [-1, 1]) stroke(0.112 * a, 0.112 * b, 0.156, 0.156, 0.785);
      break;
    case 4:
      disc(g, m, 0.012, 0, 0, 0.256, 0.095, "z", 3).rotation.y = Math.PI / 2;
      break;
    case 5: {
      const cube = group(g, 0, 0, 0.21);
      cube.rotation.set(0.48, -0.44, 0);
      for (const a of [-0.138, 0.138])
        for (const b of [-0.138, 0.138])
          for (let axis = 0; axis < 3; axis++) {
            const pos = [a, b];
            pos.splice(axis, 0, 0);
            box(
              cube,
              m,
              pos[0],
              pos[1],
              pos[2],
              axis === 0 ? 0.31 : 0.037,
              axis === 1 ? 0.31 : 0.037,
              axis === 2 ? 0.31 : 0.037,
            );
          }
      break;
    }
    case 6:
    case 7:
      for (const a of [-1, 1]) {
        stroke(0.213 * a, 0, 0.046, 0.34);
        stroke(0, 0.15 * a, 0.44, 0.046);
        if (i === 7) stroke(0.1 * a, 0.061, 0.26, 0.047, a * 0.58);
      }
      if (i === 6) {
        stroke(0, 0.045, 0.42, 0.041);
        stroke(-0.066, -0.05, 0.171, 0.041);
      }
      break;
    case 8:
      for (let j = 0; j < 3; j++) stroke((j - 1) * 0.158, -0.112 + j * 0.072, 0.097, 0.17 + j * 0.144);
      break;
  }
}
export function createEntrance(environment: T.Texture, halo: T.Texture) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.03, 80);
  scene.environment = environment;
  scene.environmentIntensity = 0.62;
  const dark = new T.Color(0x08090e);
  // Open the aperture onto the first room as the camera passes through the hub.
  const iris = mesh(scene, new T.RingGeometry(1, 1800, 96), lit(dark.getHex()), 0, 0, -2.72);
  const wheel = group(scene),
    housing = group(wheel);
  const chrome = steel(0x68758d, 0.92, 0.31),
    carbon = steel(0x262834, 0.79, 0.28),
    fire = lit(0xff6024);
  const key = new T.DirectionalLight(0xffedd7, 1.82);
  key.position.set(-3, 5, 4);
  scene.add(key);
  const rim = new T.PointLight(0xff490d, 24, 8);
  rim.position.set(-2, -1, 0);
  scene.add(rim);
  const fill = new T.PointLight(0x57ccff, 38, 8);
  fill.position.set(2.5, 2, 0.4);
  scene.add(fill);
  const sky = group(scene, 0, 0, -3);
  glow(sky, halo, 0x0d6eb6, 0.82, 4, 2, 0, 26, 22);
  glow(sky, halo, 0xff5614, 0.68, -2, -2, 0.1, 17, 15);
  glow(housing, halo, 0xff7015, 0.48, 0, 0, -1, 9, 9);
  const sparks = group(sky);
  const materials = [lit(0x3e6580), lit(0xff9853), lit(0x8596a5)];
  for (let i = 0; i < 220; i++) {
    const r = 3.3 + (8 * ((i * 71) % 223)) / 223;
    const a = i * 2.4;
    mesh(
      sparks,
      new T.OctahedronGeometry(0.006 + (0.014 * (i % 7)) / 7),
      materials[i % 3],
      r * Math.cos(a),
      r * Math.sin(a),
      i % 5,
    );
  }
  batch(sparks);
  for (let i = 0; i < 8; i++) {
    const z = -0.16 - i * 0.33;
    ring(housing, carbon, 0, 0, z, 1.63, 0.133, "z");
    ring(housing, i === 0 || i === 5 ? fire : chrome, 0, 0, z + 0.065, 1.509, 0.024, "z");
  }
  for (const r of [1.76, 2.18, 2.53, 2.6, 3.16])
    ring(housing, chrome, 0, 0, -0.12, r, r === 2.18 ? 0.16 : 0.018, "z");
  ring(housing, fire, 0, 0, 0.03, 2.054, 0.033, "z");
  for (let i = 0; i < 144; i++) {
    const a = (i * Math.PI) / 72;
    box(
      housing,
      i % 4 ? chrome : fire,
      1.88 * Math.cos(a),
      1.88 * Math.sin(a),
      0,
      i % 4 ? 0.13 : 0.24,
      0.035,
      0.128,
    ).rotation.z = a;
  }
  batch(housing);
  const guide = pilot(scene, halo);
  const nodes = projects.map((p, i) => {
    const a = Math.PI / 2 - (i * 2 * Math.PI) / 9;
    const node = group(wheel, Math.cos(a) * 2.64, Math.sin(a) * 2.64, 0.32);
    const accent = lit(new T.Color(p.light).getHex());
    disc(node, chrome, 0, 0, -0.064, 0.516, 0.251, "z");
    disc(node, carbon, 0, 0, 0.063, 0.466, 0.092, "z");
    ring(node, accent, 0, 0, 0.117, 0.417, 0.018, "z");
    symbol(node, i, accent);
    batch(node);
    return node;
  });
  function render(renderer: T.WebGLRenderer, t: number, aspect: number, offset: number, time: number) {
    const phone = aspect <= 1;
    camera.aspect = aspect;
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(phone ? Math.max(0.8, 0.384 / aspect) : 0.465 * Math.max(1, 1.56 / aspect)),
    );
    const x = phone ? 0 : -0.208,
      y = phone ? 0.175 : 0.01;
    const center = 1 - T.MathUtils.smoothstep(t, 0, 0.56);
    camera.setViewOffset(aspect, 1, x * aspect * center, y * center, aspect, 1);
    camera.position.z = 10 - 13.8 * t;
    wheel.rotation.set(0.16 * center, (-0.34 + offset * 0.013) * center, -0.12 + t * 0.86);
    sky.visible = t < 0.42;
    sparks.rotation.z = time * 0.012;
    housing.rotation.z = time * 0.057;
    guide.pose(time, t, offset);
    nodes.forEach((node, i) => {
      node.rotation.z = -wheel.rotation.z;
      node.position.z = 0.32 + 0.22 * Math.sin(t * 8 + i * 1.8);
    });
    const overlay = t >= 0.42;
    iris.visible = overlay;
    iris.scale.setScalar(0.03 + 1.55 * T.MathUtils.smoothstep(t, 0.42, 0.65));
    scene.background = overlay ? null : dark;
    renderer.autoClear = !overlay;
    if (overlay) renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = true;
  }
  function hit(ray: T.Raycaster, x: number, y: number) {
    ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), camera);
    const obj = ray.intersectObjects(nodes, true)[0]?.object;
    if (obj) return nodes.findIndex((n) => n === obj.parent);
    return guide.root.visible && ray.intersectObject(guide.root, true).length ? 0 : null;
  }
  return { scene, render, hit };
}
