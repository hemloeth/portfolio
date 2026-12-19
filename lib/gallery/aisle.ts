import * as T from "three";
import { box, group, lit, mesh, steel } from "./geometry";

// The gallery and guide occupy disjoint viewports, including during turns.
export function layout(w: number, h: number) {
  const portrait = w <= h;
  const width = portrait ? w : Math.round(w * 0.72);
  const height = portrait ? Math.round(h * 0.535) : h;
  return { portrait, width, height, aspect: width / height };
}

export function createAisle(scene: T.Scene) {
  scene.background = new T.Color(0x101524);
  // The portrait camera sits farther back. Keep guide lighting independent of distance.
  const floor = mesh(scene, new T.PlaneGeometry(48, 42), steel(0x252d43, 0.22, 0.64), 0, -0.009, 0);
  floor.rotation.x = -Math.PI / 2;
  const lane = group(scene);
  const trim = lit(0xffb34b);
  const rail = steel(0x536071, 0.38, 0.45);
  for (const x of [-1.03, 2.03]) {
    box(lane, rail, x, 0, 0, 0.034, 0.004, 32);
    for (let i = -7; i < 7; i++) box(lane, trim, x, 0.004, i * 1.45, 0.038, 0.006, 0.35);
  }
  const wall = mesh(
    scene,
    new T.PlaneGeometry(48, 20),
    new T.ShaderMaterial({
      uniforms: { accent: { value: new T.Color() } },
      vertexShader: `varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform vec3 accent;
      void main(){
        float glow=exp(-length(v*vec2(.43,.26)));
        gl_FragColor=vec4(vec3(.005,.008,.018)+accent*glow*.31,1.);
        #include <colorspace_fragment>
      }`,
    }),
    0,
    2.5,
    -5,
  );
  return (phase: number, color: string | number) => {
    lane.position.z = ((phase * 1.45) / (Math.PI * 2)) % 1.45;
    trim.color.set(color);
    (wall.material as T.ShaderMaterial).uniforms.accent.value.set(color);
  };
}
