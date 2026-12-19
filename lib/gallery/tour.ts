import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { group, haloTexture, surfaceTexture } from "./geometry";
import { buildRooms, loadPrints } from "./rooms";
import { projector } from "./projector";
import { trainer } from "./shoe";
import { stoneFloor } from "./floor";

import { lens, local, rail, rooms } from "./path";
import { installation } from "./objects";
import { createGuide } from "./guide";
import { createEntrance } from "./entrance";
import { projects } from "@/data/projects";
const rad = T.MathUtils.degToRad;

export async function tour(canvas: HTMLCanvasElement) {
  const prints = await loadPrints();
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(51, 1, 0.045, 62);
  scene.background = new T.Color(0x13161b);
  scene.fog = new T.FogExp2(0x15161d, 0.025);
  const environment = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const source = pmrem.fromScene(environment, 0.045);
  scene.environment = source.texture;
  scene.environmentIntensity = 0.35;
  environment.dispose();
  pmrem.dispose();
  scene.add(new T.HemisphereLight(0xdce7ff, 0x997362, 0.47));
  const halo = haloTexture(),
    noise = surfaceTexture();
  const { posters, roomsBuilt, lights, lamps } = buildRooms(scene, noise, halo, prints);
  const { stand, reels } = projector(scene, halo);
  const room = group(scene, 18, 0, -4, -Math.PI / 2);
  const { shoe, stage } = trainer(room);
  // Keep emitters in the scene while their display geometry is culled.
  // Changing the number of visible lights would rebuild the shaders mid-walk.
  const emitters: T.Object3D[] = [];
  scene.traverse((o) => {
    if (o instanceof T.Light && o.parent !== scene) {
      emitters.push(o);
      if (o instanceof T.SpotLight) emitters.push(o.target);
    }
  });
  emitters.forEach((o) => scene.attach(o));
  const pieces = roomsBuilt.map((parent, index) =>
    index > 1 ? installation(parent, index, rooms[index].side) : index === 0 ? stand : shoe,
  );
  const floor = stoneFloor(scene, noise, canvas.clientWidth < 800);
  const entrance = createEntrance(source.texture, halo);
  const guide = createGuide(scene, halo, true);
  guide.root.scale.setScalar(0.489);
  const guideLight = new T.PointLight(0xffeddf, 5, 3.7);
  scene.add(guideLight);
  const pick = new T.Raycaster();
  const targets: T.Object3D[] = [...pieces, ...posters, stage];
  const total = rooms.length - 1;
  let progress = 0,
    goal = 0,
    offset = 0,
    aim = 0,
    frame = 0,
    previous = 0,
    stop = false;
  let cell = -1;
  let animated = false,
    elapsed = 0;
  // A wheel or swipe rarely comes to rest on the exact exhibition coordinate.
  const idle = () => animated && progress === goal && Math.abs(goal - Math.round(goal)) < 0.18;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    if (w < h) camera.setViewOffset(w, h, 0, h * 0.14, w, h);
    else camera.clearViewOffset();
    const quality = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(1110000 / (w * h)));
    renderer.setPixelRatio(quality);
    renderer.setSize(w, h, false);
    render();
  }
  // Keep the light count constant as the camera moves. This avoids shader
  // recompilation at a doorway and avoids lighting every room every frame.
  function illuminate(index: number) {
    if (cell === index) return;
    cell = index;
    roomsBuilt.forEach((g, i) => {
      g.visible = i === 0 ? index < 2 : i === index || i === index + 1;
    });
    room.visible = index < 2;
    stand.visible = index < 1;
    if (index === 0) {
      lamps.forEach(([x, y, z, c, p, r], i) => {
        const l = lights[i];
        l.position.set(x, y, z);
        l.color.set(c);
        l.intensity = p;
        l.distance = r;
      });
      return;
    }
    const spotlight = (id: number, base: number) => {
      const side = rooms[id].side,
        color = projects[id].light;
      const positions: [number, number, number, number | string, number][] = [
        [-3.54 * side, 3.1, -1.3, color, 11],
        [5.795 * side, 4.38, -1.32, 0xfff8ef, 7],
        [0.2 * side, 4.14, 2.55, 0xfdf7ff, id === 1 ? 0 : 16],
      ];
      positions.forEach(([x, y, z, c, p], i) => {
        const l = lights[base + i];
        l.position.copy(local(id, x, y, z));
        l.color.set(c);
        l.intensity = p;
        l.distance = 6.33;
      });
    };
    spotlight(index, 0);
    spotlight(index + 1, 3);
    lights[6].position.copy(local(index, rooms[index].side * 10.4, 3.531, 3.6));
    lights[6].intensity = 7;
    lights[6].color.set(projects[index + 1].light);
  }
  function render() {
    const roomProgress = Math.max(0, progress);
    const fraction = roomProgress / total;
    illuminate(Math.min(total - 1, Math.floor(roomProgress)));
    const { x: yaw, y: pitch, z: fov } = lens.getPoint(fraction);
    camera.position.copy(rail.getPoint(fraction));
    camera.rotation.set(
      rad(pitch),
      -rad(yaw + offset + (camera.aspect < 1 ? 1.2 * Math.max(0, 1 - roomProgress * 4) : 0)),
      0,
      "YXZ",
    );
    const framing = Math.max(1, 1.5 / camera.aspect);
    camera.fov = Math.min(122, 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(rad(fov / 2)) * framing)));
    camera.updateProjectionMatrix();
    reels.forEach((r, i) => (r.rotation.z = roomProgress * 7.5 + i * 0.39));
    shoe.rotation.y = 0.256 + (roomProgress - 1) * 2.17;
    pieces.forEach((obj, id) => {
      if (id > 1) obj.rotation.y = rooms[id].side * T.MathUtils.clamp(progress - id, -0.58, 0.4) * 1.63;
    });
    if (progress >= -0.36) {
      const id = Math.round(roomProgress);
      const distance = Math.abs(progress - id);
      const walking = T.MathUtils.smoothstep(distance, 0.015, 0.212);
      // Keep the guide on the floor in front of the dolly, easing toward the aisle on turns.
      const bearing = -rad(yaw);
      const portrait = camera.aspect < 1;
      const depth = T.MathUtils.lerp(portrait ? 4.62 : 6.58, 4.03, walking);
      // The trainer and odd-numbered installations occupy the right side of the aisle.
      const aisle = portrait ? 0.394 : id === 0 ? 0.139 : id % 2 ? 0.556 : 0.452;
      const x = aisle * depth * (1 - walking * walking);
      guide.root.position.set(
        camera.position.x + x * Math.cos(bearing) - depth * Math.sin(bearing),
        0.015,
        camera.position.z - x * Math.sin(bearing) - depth * Math.cos(bearing),
      );
      guide.root.rotation.y =
        bearing + T.MathUtils.lerp(id === 0 && !portrait ? -0.33 : -0.63, Math.PI, walking);
      guideLight.position.copy(guide.root.position).lerp(camera.position, 0.22);
      guideLight.position.y = 1.95;
      guide.pose(animated ? elapsed : 1.25, walking, progress * 68, id);
      renderer.render(scene, camera);
    }
    if (progress < 0)
      entrance.render(renderer, progress + 1, camera.aspect, offset, animated ? elapsed : 1.25);
    canvas.dataset.progress = progress.toFixed(4);
  }
  function draw(now: number) {
    frame = 0;
    const dt = T.MathUtils.clamp(now - previous, 0, 240);
    if (idle() && aim === offset && dt < (progress < 0 ? 31 : 45)) {
      frame = requestAnimationFrame(draw);
      return;
    }
    previous = now;
    if (animated) elapsed += Math.min(dt, 66) / 1000;
    const t = 1 - Math.exp(-dt / 95);
    progress += t * (goal - progress);
    offset += t * (aim - offset);
    if (Math.abs(goal - progress) < 0.00019) progress = goal;
    if (Math.abs(aim - offset) < 0.007) offset = aim;
    render();
    if (progress !== goal || aim !== offset || idle()) frame = requestAnimationFrame(draw);
  }
  function play() {
    if (frame || stop) return;
    previous = performance.now();
    frame = requestAnimationFrame(draw);
  }
  function hit(x: number, y: number) {
    const b = canvas.getBoundingClientRect();
    pick.setFromCamera(
      new T.Vector2(((x - b.left) * 2) / b.width - 1, 1 - ((y - b.top) * 2) / b.height),
      camera,
    );
    if (progress < -0.5)
      return entrance.hit(pick, x / b.width - b.left / b.width, (y - b.top) / b.height);
    if (
      progress >= -0.36 &&
      pick.intersectObject(guide.root, true).some(({ object }) => {
        for (let o: T.Object3D | null = object; o; o = o.parent) if (!o.visible) return false;
        return !((object as T.Mesh).material as T.Material).transparent;
      })
    )
      return Math.max(0, Math.round(progress));
    const obj = pick.intersectObjects(
      targets.filter(
        (_, i) => Math.abs(progress - (i % rooms.length)) < 1 || (targets[i] === stage && progress < 2),
      ),
      true,
    )[0]?.object;
    if (!obj) return null;
    for (let p: T.Object3D | null = obj; p; p = p.parent) {
      if (p === stage) return 1;
      const id = targets.indexOf(p);
      if (id >= 0) return id % rooms.length;
    }
    return null;
  }
  // Compile materials before the first turn, including the ones behind the entrance.
  await renderer.compileAsync(scene, camera);
  let lastWidth = canvas.clientWidth,
    lastHeight = canvas.clientHeight;
  const observer = new ResizeObserver(() => {
    if (canvas.clientWidth === lastWidth && canvas.clientHeight === lastHeight) return;
    lastWidth = canvas.clientWidth;
    lastHeight = canvas.clientHeight;
    resize();
  });
  observer.observe(canvas);
  // Warm the reflected view before the first visible frame.
  progress = 0.46;
  resize();
  progress = 0;
  render();
  return {
    hit,
    animate(enabled: boolean) {
      animated = enabled;
      play();
    },
    set(value: number, instant = false) {
      goal = T.MathUtils.clamp(value, -1, total);
      if (progress === goal && offset === 0 && aim === 0) return;
      if (instant) {
        progress = goal;
        offset = aim = 0;
        render();
        if (idle()) play();
      } else play();
    },
    turn(degrees: number) {
      aim = T.MathUtils.clamp(degrees, -38, 38);
      play();
    },
    dispose() {
      stop = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      const materials = new Set<T.Material>(),
        textures = new Set<T.Texture>([halo, noise, ...prints]);
      const resources = new T.Group();
      resources.add(scene, entrance.scene);
      resources.traverse((obj) => {
        if (obj instanceof T.Mesh && obj !== floor) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach((m) => {
        for (const value of Object.values(m)) if (value instanceof T.Texture) textures.add(value);
        m.dispose();
      });
      textures.forEach((t) => t.dispose());
      floor.dispose();
      floor.geometry.dispose();
      source.dispose();
      renderer.dispose();
    },
  };
}
