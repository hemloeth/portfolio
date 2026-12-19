import { Matrix4, Object3D, PerspectiveCamera } from "three";
import { projects } from "@/data/projects";

// Units are poster heights. Positions are specified in screen space so that
// the gaps stay legible at different depths and on narrow screens.
const stops = [
  // screen X, distance behind focus, yaw, exposure
  [0, 0, 0, 1],
  [0.787, 0.43, 0.345, 0.84],
  [1.32, 1.01, 0.338, 0.67],
  [1.748, 1.65, 0.285, 0.54],
  [2.118, 2.24, 0.24, 0.42],
  [2.475, 2.7, 0.18, 0.3],
];

const focus = 1.85;
const count = projects.length;
export const nearest = (distance: number) => distance - Math.round(distance / count) * count;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function pose(offset: number) {
  const d = Math.abs(offset);
  const index = Math.floor(d);
  const t = d - index;
  const [x, z, angle, brightness] = stops[index].map((v, i) => lerp(v, stops[index + 1][i], t));
  return { x, z, angle, brightness };
}

// The camera looks down -Z. Hand its view transforms to the browser's
// 3D compositor, keeping real, focusable HTML artwork instead of a flat canvas.
export function createGallery(stage: HTMLElement, initial: number) {
  const camera = new PerspectiveCamera((2 * Math.atan(0.5 / focus) * 180) / Math.PI, 1, 0.01, 30);
  const plane = new Object3D();
  const view = new Matrix4();
  const frames = Array.from(stage.querySelectorAll<HTMLElement>("[data-frame]"));
  let height = 1;
  let position = initial,
    destination = initial;
  let pointerX = 0,
    pointerY = 0,
    aimX = 0,
    aimY = 0;
  let raf = 0,
    last = 0,
    reduced = false;

  function render() {
    const travel = Math.min(1, Math.abs(position - destination));
    const centre = position * 0.8;
    camera.position.set(centre + pointerX * 0.07, pointerY * 0.042, focus + travel * 0.105);
    camera.lookAt(centre, 0, 0);
    camera.updateMatrixWorld();

    frames.forEach((frame, i) => {
      const delta = nearest(i - position);
      const sign = Math.sign(delta);
      const { x, z, angle, brightness } = pose(delta);
      const spill = Math.max(0, Math.min(1, (4.5 - Math.abs(delta)) * 2));
      plane.position.set(centre + (sign * x * (focus + z)) / focus, 0, -z);
      plane.rotation.y = sign * angle;
      plane.updateMatrix();
      view.multiplyMatrices(camera.matrixWorldInverse, plane.matrix);
      const m = view.elements;
      // CSS uses Y-down and its perspective origin is at +focalLength.
      m[1] *= -1;
      m[4] *= -1;
      m[6] *= -1;
      m[9] *= -1;
      m[12] *= height;
      m[13] *= -height;
      m[14] = (m[14] + focus) * height;
      frame.style.transform = "matrix3d(" + m.join(",") + ")";
      frame.style.setProperty("--exposure", String(brightness));
      frame.style.opacity = String(spill);
      frame.style.zIndex = String(Math.round(100 - Math.abs(delta) * 10));
      frame.style.pointerEvents = spill < 0.5 ? "none" : "auto";
    });
    stage.style.setProperty("--pan", position * -48 - pointerX * 12 + "px");
  }

  function tick(time: number) {
    raf = 0;
    const dt = Math.min(60, time - last);
    last = time;
    const ease = reduced ? 1 : 1 - Math.exp(-dt / 112);
    position = lerp(position, destination, ease);
    pointerX = lerp(pointerX, aimX, ease);
    pointerY = lerp(pointerY, aimY, ease);
    const moving =
      Math.abs(position - destination) + Math.abs(pointerX - aimX) + Math.abs(pointerY - aimY) > 0.00055;
    if (moving) raf = requestAnimationFrame(tick);
    else {
      position = destination;
      pointerX = aimX;
      pointerY = aimY;
    }
    render();
  }

  function play() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }

  function resize() {
    height = stage.getBoundingClientRect().height || 1;
    camera.aspect = stage.clientWidth / height;
    camera.updateProjectionMatrix();
    const focalLength = (camera.projectionMatrix.elements[5] * height) / 2;
    stage.style.perspective = focalLength + "px";
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  stage.dataset.ready = "true";
  return {
    focus(index: number, reduce: boolean) {
      reduced = reduce;
      destination += nearest(index - destination);
      if (reduce) {
        aimX = aimY = 0;
        position = destination;
      }
      play();
    },
    look(x: number, y: number) {
      if (reduced) return;
      aimX = x;
      aimY = y;
      play();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(raf);
    },
  };
}
