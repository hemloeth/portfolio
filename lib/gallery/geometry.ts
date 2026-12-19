import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
export const steel = (color: number, metalness = 0.45, roughness = 0.44) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
export const lit = (color: number) => new T.MeshBasicMaterial({ color, toneMapped: false });
export function group(parent: T.Object3D, x = 0, y = 0, z = 0, yaw = 0) {
  const obj = new T.Group();
  obj.position.set(x, y, z);
  obj.rotation.y = yaw;
  parent.add(obj);
  return obj;
}
export function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const obj = new T.Mesh(geometry, material);
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export function box(
  parent: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return mesh(
    parent,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
export function disc(
  parent: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis: "x" | "y" | "z" = "y",
  segments = 64,
) {
  const obj = mesh(parent, new T.CylinderGeometry(r, r, h, segments), m, x, y, z);
  if (axis === "x") obj.rotation.z = Math.PI / 2;
  if (axis === "z") obj.rotation.x = Math.PI / 2;
  return obj;
}
export function ring(
  parent: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  tube: number,
  axis: "x" | "y" | "z" = "y",
) {
  const obj = mesh(parent, new T.TorusGeometry(r, tube, 8, 96), m, x, y, z);
  if (axis === "x") obj.rotation.y = Math.PI / 2;
  if (axis === "y") obj.rotation.x = Math.PI / 2;
  return obj;
}
export function line(parent: T.Object3D, m: T.Material, pts: Point[], r: number, steps = 32) {
  const path = new T.CatmullRomCurve3(pts.map((p) => V(...p)));
  return mesh(parent, new T.TubeGeometry(path, steps, r, 8, false), m);
}
export function draw(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function textPanel(
  parent: T.Object3D,
  text: string,
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bold = false,
) {
  const width = 1024,
    height = Math.max(48, Math.round((width * h) / w));
  const map = draw(width, height, (c) => {
    c.font = `${bold ? 700 : 500} ${height}px ${bold ? "Arial" : "monospace"}`;
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, width / 2, height * 0.53, width * 0.98);
  });
  return mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}

// Bake repeated architecture and machining details into one draw call per
// material. Independently movable groups such as the reels are batched separately.
export function batch(root: T.Group) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const parts = new Map<T.Material, T.BufferGeometry[]>();
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || obj.material.transparent || obj.userData.dynamic) return;
    const shape = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    shape.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, obj.matrixWorld));
    if (!parts.has(obj.material)) parts.set(obj.material, []);
    parts.get(obj.material)!.push(shape);
    obj.geometry.dispose();
  });
  const remove: T.Mesh[] = [];
  root.traverse((obj) => {
    if (obj instanceof T.Mesh && !obj.material.transparent && !obj.userData.dynamic) remove.push(obj);
  });
  remove.forEach((obj) => obj.removeFromParent());
  for (const [m, geos] of parts) {
    const shape = mergeGeometries(geos, false);
    if (shape) mesh(root, shape, m);
    geos.forEach((g) => g.dispose());
  }
}

export function surfaceTexture() {
  let seed = 3589;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const texture = draw(512, 512, (ctx) => {
    ctx.fillStyle = "#a7a7ac";
    ctx.fillRect(0, 0, 512, 512);
    for (const size of [8, 24, 80, 256, 512]) {
      const layer = document.createElement("canvas");
      layer.width = layer.height = size;
      const context = layer.getContext("2d")!,
        pixels = context.createImageData(size, size);
      for (let n = 0; n < pixels.data.length; n += 4) {
        const tone = random() * 255;
        pixels.data.set([tone, tone, tone, 255], n);
      }
      context.putImageData(pixels, 0, 0);
      ctx.globalAlpha = size === 512 ? 0.22 : 0.105;
      ctx.drawImage(layer, 0, 0, 512, 512);
    }
  });
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  return texture;
}
export function haloTexture() {
  return draw(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    [1, 0.68, 0.37, 0.17, 0.06, 0].forEach((v, i) =>
      g.addColorStop(i / 5, "rgba(255,255,255," + v + ")"),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
export function glow(
  parent: T.Object3D,
  map: T.Texture,
  color: number,
  opacity: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
) {
  const material = new T.MeshBasicMaterial({
    color,
    map,
    blending: T.AdditiveBlending,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return mesh(parent, new T.PlaneGeometry(w, h), material, x, y, z);
}
