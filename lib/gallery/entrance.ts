import { BloomEffect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import * as T from "three";
import { batch, box, draw, glow, group, lit, mesh, steel, textPanel } from "./geometry";
import { createGuide, shadowFloor } from "./guide";

export function createEntrance(environment: T.Texture, halo: T.Texture) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.04, 95);
  scene.environment = environment;
  scene.environmentIntensity = 0.64;
  const city = group(scene),
    skyline = group(city),
    deck = group(city);
  const sky = draw(32, 768, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 768);
    for (const [n, color] of [
      [0, "#050823"],
      [0.27, "#282963"],
      [0.398, "#8650bb"],
      [0.47, "#f88185"],
      [0.518, "#ffba76"],
      [0.58, "#502358"],
      [1, "#071336"],
    ] as const)
      g.addColorStop(n, color);
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 768);
  });
  mesh(city, new T.PlaneGeometry(180, 60), new T.MeshBasicMaterial({ map: sky }), 0, 1, -43);
  const key = shadowFloor(scene);
  const rim = new T.PointLight(0x54daff, 31, 7);
  rim.position.set(2.7, 3.7, -0.98);
  scene.add(rim);
  const amber = new T.PointLight(0xff5829, 18, 6);
  amber.position.set(-1.9, 2.2, -1.2);
  scene.add(amber);
  const neon = lit(0x47edff),
    warm = lit(0xff8250),
    white = lit(0xffedd6),
    purple = lit(0xc399ff),
    black = steel(0x10142b, 0.31, 0.59);
  const windows = [neon, warm, white, purple, lit(0x6867bc), lit(0x434571)];
  const tones = [lit(0x462854), lit(0x241c46), lit(0x121936)];
  let seed = 861;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let layer = 0; layer < 3; layer++) {
    for (let i = -15; i <= 15; i++) {
      const x = i * (2.38 - 0.42 * layer),
        z = -32 + layer * 10 + rand() * 2;
      const w = 1.01 + rand() * 1.32;
      const y = -1.66 + rand() * 6.4 + Math.min(3, Math.abs(x) * 0.28) - layer * 0.83;
      const h = y + 10;
      box(skyline, tones[layer], x, y - h / 2, z, w, h, 1.45);
      const strip = windows[Math.floor(rand() * 4)];
      if (rand() > 0.51) {
        box(skyline, strip, x + w * 0.41, y - 1.06, z + 0.749, 0.037, 2.12, 0.036);
        box(skyline, tones[layer], x, y + 0.39, z, 0.081, 0.84, 0.09);
        box(skyline, warm, x, y + 0.84, z, 0.08, 0.08, 0.08);
      }
      for (let k = 0; k < 16; k++) {
        const yy = y - 0.25 - k * 0.385;
        if (rand() > 0.61)
          box(
            skyline,
            windows[Math.floor(rand() * 6)],
            x + (rand() - 0.5) * w * 0.5,
            yy,
            z + 0.744,
            w * (0.08 + rand() * 0.37),
            0.053,
            0.03,
          );
      }
    }
  }
  batch(skyline);
  // Distant office lights and illuminated roof lines.
  const night = group(city);
  for (let i = 0; i < 48; i++) {
    const x = (rand() - 0.5) * 42,
      z = -20 - rand() * 18,
      h = rand() * 6 + 2;
    const w = 0.45 + rand() * 0.76;
    box(night, tones[1], x, h / 2 - 1, z, w, h + 2, 0.77);
    box(night, windows[i % 4], x, h, z, w, 0.021, 0.82);
    for (let j = 0; j < h * 4; j++) {
      const y = h - 0.184 - j * 0.231;
      box(
        night,
        windows[rand() > 0.8 ? i % 4 : 5],
        x + (rand() - 0.5) * 0.49 * w,
        y,
        z + 0.41,
        w * 0.265,
        0.056,
        0.03,
      );
    }
  }
  batch(night);
  // Long exposure traffic and a moving express train at different depths.
  glow(city, halo, 0xfc5a41, 0.55, -3, 2, -8, 13, 7);
  glow(city, halo, 0x4064fc, 0.62, 4, 1, -7, 15, 10);
  const trains = [-1, 1].map((s) => {
    const train = group(city, 0, 1.22 + s * 0.66, -7 + s * 1.32);
    for (let i = 0; i < 6; i++) {
      box(train, black, i * 1.386, 0, 0, 1.36, 0.287, 0.394, 0.08);
      box(train, s > 0 ? neon : warm, i * 1.386, 0.021, 0.2, 1.22, 0.068, 0.03);
    }
    batch(train);
    return train;
  });
  for (let j = 0; j < 4; j++) {
    const lane = group(city, 0, j * 1.46 + 1.22, -9 - j * 2);
    lane.rotation.z = j % 2 ? 0.084 : -0.14;
    box(lane, j % 2 ? purple : neon, 0, 0, 0, 48, 0.013, 0.023);
  }
  for (let i = -9; i <= 9; i++) {
    box(deck, black, i * 1.05, -0.125, -3, 1.036, 0.241, 15);
    box(deck, i % 2 ? neon : warm, i * 1.05, 0.002, -2.06, 0.025, 0.012, 3.75);
  }
  for (const s of [-1, 1]) {
    const sign = group(deck, s * 3.47, 0, -2.56, -s * 0.35);
    box(sign, black, 0, 1.071, 0, 0.133, 2.14, 0.127);
    box(sign, neon, 0, 1.4, 0.077, 0.071, 1.19, 0.037);
    glow(sign, halo, 0x47edff, 0.6, 0, 1.4, 0.12, 1.45, 3.12);
    const frame = group(deck, s * 2.18, 0, -5.42);
    box(frame, black, 0, 2.64, 0, 0.49, 5.28, 0.51);
    box(frame, s < 0 ? neon : warm, -s * 0.224, 2.64, 0.264, 0.068, 5.28, 0.085);
    glow(frame, halo, s < 0 ? 0x36aaff : 0xff3803, 0.82, 0, 2.54, 0.3, 1.8, 10);
  }
  box(deck, black, 0, 5.06, -5.42, 4.15, 0.426, 0.5);
  box(deck, white, 0, 4.844, -5.18, 3.86, 0.039, 0.036);
  textPanel(deck, "G A L L E R Y    /    0 9", "#ffffff", 0, 5.07, -5.14, 2.3, 0.221);
  box(deck, black, 0, 0.086, -5.411, 4.46, 0.17, 0.446);
  // A pair of sliding doors masks the handoff between the two perspective cameras.
  const doors = [-1, 1].map((s) => {
    const door = group(scene);
    box(door, black, 0, 0, 0, 22, 34, 0.185);
    box(door, s === 1 ? neon : warm, -s * 10.96, 0, 0.111, 0.058, 34, 0.039);
    return door;
  });
  const guide = createGuide(city, halo);
  guide.root.scale.setScalar(0.884);
  let bloom: EffectComposer | undefined;
  let lastSize = "";
  const dark = new T.Color(0x06091c);
  function render(
    renderer: T.WebGLRenderer,
    t: number,
    aspect: number,
    offset: number,
    time: number,
    step: number,
    gait: number,
    returning: number,
  ) {
    const portrait = aspect <= 1,
      center = 1 - T.MathUtils.smoothstep(t, 0, 0.56);
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(portrait ? Math.max(0.589, 0.283 / aspect) : 0.368 * Math.max(1, 1.31 / aspect)),
    );
    camera.setViewOffset(
      aspect,
      1,
      portrait ? 0 : -0.202 * aspect * center,
      portrait ? 0.198 * center : 0,
      aspect,
      1,
    );
    camera.position.set(0.012 * offset * center, 1.76, 7.65 - 12.47 * t);
    camera.rotation.y = offset * 0.009 * center;
    const walk = T.MathUtils.smoothstep(t, 0, 0.184);
    guide.root.position.set(-0.12 * center, 0, -9.19 * t);
    guide.root.rotation.y = -0.271 + walk * (3.41 - Math.PI * returning) + offset * 0.012;
    guide.pose(time, walk * gait, step, t < 0.02 ? -1 : -2);
    trains.forEach(
      (o, i) => (o.position.x = (((time * (i ? 3 : 4.4) + i * 21) % 44) - 22) * (i ? 1 : -1) - 3.5),
    );
    const overlay = t >= 0.64;
    key.visible = !overlay;
    city.visible = !overlay;
    doors.forEach((d, i) => {
      d.visible = t > 0.34 && t < 0.94;
      d.position.set(
        (i ? 1 : -1) *
          (10.99 +
            16 * (1 - T.MathUtils.smoothstep(t, 0.34, 0.63) + T.MathUtils.smoothstep(t, 0.64, 0.94))),
        1.8,
        camera.position.z - 1.16,
      );
    });
    scene.background = overlay ? null : dark;
    renderer.autoClear = !overlay;
    if (overlay) renderer.clearDepth();
    if (t === 0 && renderer.domElement.clientWidth >= 1100 && !matchMedia("(pointer: coarse)").matches) {
      if (!bloom) {
        bloom = new EffectComposer(renderer);
        bloom.addPass(new RenderPass(scene, camera));
        bloom.addPass(
          new EffectPass(
            camera,
            new BloomEffect({
              intensity: 0.16,
              luminanceThreshold: 0.83,
              mipmapBlur: true,
              levels: 3,
            }),
          ),
        );
      }
      const { clientWidth: w, clientHeight: h } = renderer.domElement;
      if (lastSize !== w + "x" + h) {
        bloom.setSize(w, h, false);
        lastSize = w + "x" + h;
      }
      bloom.render();
    } else renderer.render(scene, camera);
    renderer.autoClear = true;
  }
  function hit(ray: T.Raycaster, x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - 2 * y), camera);
    return ray
      .intersectObject(guide.root, true)
      .some((h) => !((h.object as T.Mesh).material as T.Material).transparent)
      ? 0
      : null;
  }
  return { scene, render, hit, key, dispose: () => bloom?.dispose() };
}
