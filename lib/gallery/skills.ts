import * as T from "three";
import { box, disc, group, lit, ring } from "./geometry";
import { projects } from "@/data/projects";

// Each demonstration is built in the space above the guide's outstretched hand.
export function demonstrations(root: T.Group) {
  const white = lit(0xffffff),
    ink = lit(0x11172b);
  const models: T.Group[] = [];
  const exhibits = projects.map(({ light }, id) => {
    const m = lit(new T.Color(light).getHex()),
      g = group(root, 1.26, 2.73, 0.14);
    models.push(g);
    const bar = (x: number, y: number, w: number, h: number, a = 0) => {
      const b = box(g, m, x, y, 0, w, h, 0.074, 0.019);
      b.rotation.z = a;
      return b;
    };
    const dot = (x: number, y: number) => disc(g, white, x, y, 0.052, 0.106, 0.09, "z", 16);
    switch (id) {
      case 0: {
        const nodes = [dot(-0.33, 0), dot(0.29, 0.31), dot(0.29, -0.31)];
        bar(0, 0.154, 0.66, 0.066, 0.464);
        bar(0, -0.154, 0.66, 0.066, -0.464);
        return (t: number) => {
          nodes.forEach((n, i) => n.scale.setScalar(1 + 0.34 * Math.sin(t * 4 - i * 2)));
          return 0.15 * Math.sin(t * 4);
        };
      }
      case 1: {
        for (let i = 1; i < 4; i++) ring(g, i === 2 ? white : m, 0, 0, 0, 0.124 * i, 0.036, "z");
        const dart = bar(0.2, 0.2, 0.56, 0.077, 0.785);
        return (t: number) => {
          dart.position.x = dart.position.y = 0.2 + 0.42 * Math.pow(Math.sin(t * 2), 6);
          return dart.position.x * 0.62;
        };
      }
      case 2: {
        ring(g, m, 0, 0, 0, 0.279, 0.054, "z");
        bar(0.309, -0.294, 0.378, 0.105, -0.785);
        return (t: number) => {
          g.position.x = 1.24 + 0.224 * Math.sin(t * 3);
          return 0.17 * Math.cos(t * 3);
        };
      }
      case 3: {
        const tiles = [-1, 1].flatMap((x) =>
          [-1, 1].map((y) => bar(x * 0.208, y * 0.208, 0.311, 0.311, 0.785)),
        );
        return (t: number) => {
          tiles.forEach((o, i) => (o.rotation.z = 0.785 + 0.78 * Math.sin(t * 2 + i * 0.19)));
          return 0.17 * Math.sin(t * 2);
        };
      }
      case 4: {
        box(g, ink, 0, 0, -0.08, 0.94, 0.61, 0.08, 0.076);
        const play = disc(g, m, 0, 0, 0, 0.257, 0.074, "z", 3);
        play.rotation.y = Math.PI / 2;
        const slider = bar(0, -0.27, 0.8, 0.051);
        return (t: number) => {
          slider.scale.x = (t * 0.42) % 1;
          slider.position.x = 0.4 * (slider.scale.x - 1);
          return 0.14 * Math.cos(t * 5);
        };
      }
      case 5: {
        const cube = box(g, m, 0, 0, 0, 0.6, 0.6, 0.6, 0.047);
        cube.material = new T.MeshStandardMaterial({
          color: light,
          emissive: light,
          emissiveIntensity: 0.21,
          metalness: 0.44,
          roughness: 0.29,
        });
        m.dispose();
        return (t: number) => {
          cube.rotation.set(t, t * 1.3, 0.2);
          return 0.23 * Math.sin(t * 2);
        };
      }
      case 6: {
        box(g, ink, 0, 0, -0.08, 0.95, 0.76, 0.1, 0.057);
        bar(0, 0.273, 0.846, 0.09);
        bar(-0.193, 0.038, 0.388, 0.218);
        const button = bar(0.22, -0.195, 0.3, 0.103);
        return (t: number) => {
          button.scale.setScalar(0.93 + 0.27 * Math.sin(t * 4));
          return -0.16 * Math.sin(t * 4);
        };
      }
      case 7: {
        box(g, m, 0, 0, -0.075, 0.902, 0.533, 0.081, 0.044);
        for (const s of [-1, 1])
          box(g, ink, 0.211 * s, 0.098, 0, 0.551, 0.059, 0.044).rotation.z = s * 0.57;
        return (t: number) => {
          const flight = (t * 0.45) % 1;
          g.position.y = 2.59 + 0.68 * flight * flight;
          g.rotation.z = 0.19 * flight;
          return 0.32 * flight;
        };
      }
      default: {
        const bars = [0, 1, 2, 3].map((i) => bar((i - 1.5) * 0.229, 0, 0.165, 1));
        return (t: number) => {
          bars.forEach((o, i) => {
            o.scale.y = 0.22 + i * 0.176 + 0.125 * Math.sin(t * 3 - i);
            o.position.y = o.scale.y / 2 - 0.395;
          });
          return -0.14 * Math.cos(t * 3);
        };
      }
    }
  });

  return (id: number, t: number, weight: number) => {
    models.forEach((o, i) => {
      o.visible = i === id && weight > 0.2;
      o.scale.setScalar(weight * 0.81);
    });
    return 1.49 + exhibits[id](t);
  };
}
