import * as T from "three";
import { FontLoader, type FontData } from "three/addons/loaders/FontLoader.js";
import { letters } from "./letters";
import { mesh } from "./geometry";

const font = new FontLoader().parse(letters as unknown as FontData);
export function lettering(
  parent: T.Object3D,
  label: string,
  material: T.Material,
  width: number,
  height: number,
  y: number,
  depth = 0.08,
) {
  const shapes = font.generateShapes(label.toUpperCase(), 1);
  const geometry = new T.ExtrudeGeometry(shapes, {
    depth,
    curveSegments: 5,
    bevelSegments: 2,
    bevelThickness: 0.009,
    bevelSize: 0.009,
  });
  geometry.center();
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new T.Vector3());
  const scale = Math.min(width / size.x, height / size.y);
  const name = mesh(parent, geometry, material, 0, y, 0.04 + (depth * scale) / 2);
  name.scale.setScalar(scale);
  return name;
}
