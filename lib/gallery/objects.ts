import * as T from "three";
import { batch, box, disc, draw, group, line, lit, mesh, ring, steel, textPanel } from "./geometry";

const tau = Math.PI * 2;
function ball(parent: T.Group, m: T.Material, x: number, y: number, z: number, r: number) {
  return mesh(parent, new T.SphereGeometry(r, 24, 16), m, x, y, z);
}
function ceramic(parent: T.Group, m: T.Material, profile: [number, number][]) {
  return mesh(
    parent,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      72,
    ),
    m,
  );
}

// Small architectural study with cut-through arches and individual stone steps.
function courtyard(root: T.Group) {
  const clay = steel(0xdf7543, 0.03, 0.82),
    warm = steel(0xffb573, 0.06, 0.64),
    pool = steel(0x198d96, 0.4, 0.13);
  const base = group(root, 0, -1.49, 0, -0.39);
  box(base, clay, 0, 0.12, 0, 3.34, 0.24, 2.49, 0.04);
  box(base, pool, 0.24, 0.258, 0.674, 2.66, 0.04, 0.847);
  for (let k = 0; k < 3; k++) {
    const g = group(base, 0.47, 0.23, -0.92 + k * 0.412);
    const arch = new T.Shape();
    arch.moveTo(-1, 0);
    arch.lineTo(-1, 2.58);
    arch.lineTo(1, 2.58);
    arch.lineTo(1, 0);
    arch.lineTo(0.711, 0);
    arch.lineTo(0.711, 1.36);
    arch.absarc(0, 1.36, 0.711, 0, Math.PI, false);
    arch.lineTo(-0.711, 0);
    arch.closePath();
    mesh(
      g,
      new T.ExtrudeGeometry(arch, {
        depth: 0.25,
        bevelSize: 0.013,
        bevelThickness: 0.015,
        bevelSegments: 2,
      }),
      k === 1 ? warm : clay,
    );
    box(g, warm, 0, 2.59, 0.12, 2.16, 0.084, 0.43);
  }
  for (let i = 0; i < 12; i++) {
    const h = (i + 1) * 0.205;
    box(
      base,
      i % 2 === 0 ? clay : warm,
      -1.079,
      0.24 + h * 0.5,
      1.086 - i * 0.181,
      0.962,
      h,
      0.184,
      0.012,
    );
  }
  for (const x of [-1.5, -0.63]) box(base, clay, x, 1.641, -0.965, 0.15, 2.81, 0.38);
  box(base, warm, -1.065, 3.1, -0.952, 1.11, 0.19, 0.81);
  box(base, warm, 0, 0.273, 1.172, 3.34, 0.088, 0.13);
  box(base, warm, 1.585, 0.26, 0, 0.127, 0.09, 2.32);
  const sun = disc(base, lit(0xffb555), 0.4, 2.51, -1.45, 0.89, 0.088, "z");
  sun.position.y += 0.45;
  for (let i = 0; i < 4; i++) {
    const stalk = group(base, 1.24, 0.28, 0.628, i * 1.61);
    line(
      stalk,
      steel(0x445832, 0.02),
      [
        [0, 0, 0],
        [0.05, 0.41, 0],
        [0.25, 0.71, 0],
      ],
      0.022,
    );
    for (let j = 0; j < 4; j++)
      ball(
        stalk,
        steel(0x416838, 0.08),
        0.2 + Math.cos(j) * 0.11,
        0.65 + j * 0.064,
        0.064 * Math.sin(j),
        0.14,
      ).scale.set(1, 1.43, 0.46);
  }
}

function tea(root: T.Group) {
  const finish = steel(0x08421e, 0.24, 0.59),
    ivory = steel(0xffedc6, 0.16),
    leaf = steel(0x94b807, 0.02);
  const tin = group(root, -0.38, -0.061, -0.24, 0.034);
  tin.rotation.z = -0.105;
  disc(tin, finish, 0, 0, 0, 1.03, 2.53);
  disc(tin, finish, 0, 1.36, 0, 1.056, 0.18);
  ring(tin, leaf, 0, 1.26, 0, 1.02, 0.022);
  ring(tin, ivory, 0, -1.245, 0, 1.013, 0.019);
  const art = draw(720, 790, (c) => {
    c.fillStyle = "#e4ff23";
    c.textAlign = "center";
    c.font = "bold 249px Georgia";
    c.fillText("Kori", 360, 274);
    c.fillStyle = "#ffebae";
    for (const a of [-0.81, 0, 0.81]) {
      c.save();
      c.translate(360, 638);
      c.rotate(a);
      c.beginPath();
      c.ellipse(0, -152, 65, 154, 0, 0, tau);
      c.fill();
      c.restore();
    }
    c.font = "28px monospace";
    c.fillText("M A T C H A", 360, 728);
  });
  mesh(
    tin,
    new T.CylinderGeometry(1.035, 1.035, 2.17, 64, 1, true, -1.201, 2.402),
    new T.MeshBasicMaterial({ map: art, transparent: true }),
  );
  const bowl = group(root, 0.843, -1.204, 0.941);
  ceramic(bowl, ivory, [
    [0, 0],
    [0.39, 0],
    [0.405, 0.078],
    [0.52, 0.102],
    [0.73, 0.245],
    [0.82, 0.654],
    [0.83, 0.74],
    [0.776, 0.755],
    [0.758, 0.655],
    [0, 0.53],
  ]);
  disc(bowl, leaf, 0, 0.664, 0, 0.76, 0.027);
  const whisk = group(bowl, 0.21, 0.65, 0.065);
  whisk.rotation.z = -0.417;
  const bamboo = steel(0xf5c773, 0.084);
  disc(whisk, bamboo, 0, 1.01, 0, 0.115, 0.762);
  for (let a = 0; a < 28; a++) {
    const t = (a * tau) / 28,
      x = Math.cos(t),
      z = Math.sin(t);
    line(
      whisk,
      bamboo,
      [
        [0.112 * x, 0.74, 0.112 * z],
        [0.315 * x, 0.23, 0.315 * z],
        [0.255 * x, 0.016, 0.255 * z],
      ],
      0.012,
      12,
    );
  }
  ring(whisk, finish, 0, 0.636, 0, 0.147, 0.029);
}
function eclipse(root: T.Group) {
  const obsidian = steel(0x100e15, 0.65, 0.29),
    rim = lit(0xff4022),
    litEdge = lit(0xffb38e);
  ball(root, obsidian, 0, 0, 0, 1.16);
  ring(root, rim, 0, 0, -0.19, 1.208, 0.086, "z");
  ring(root, litEdge, 0, 0, -0.135, 1.175, 0.018, "z");
  const orbit = group(root);
  orbit.rotation.z = 0.42;
  orbit.rotation.x = 0.26;
  ring(orbit, steel(0xa09aa7), 0, 0, 0, 1.804, 0.019);
  ring(orbit, rim, 0, 0.025, 0, 1.924, 0.011);
  const satellite = group(orbit, 1.493, 0, 1.023, -0.41);
  const foil = steel(0xf6bf61, 0.67, 0.24);
  box(satellite, foil, 0, 0, 0, 0.364, 0.362, 0.41, 0.026);
  for (const s of [-1, 1]) {
    box(satellite, obsidian, s * 0.553, 0, 0, 0.651, 0.341, 0.053);
    for (let i = 0; i < 6; i++)
      box(satellite, steel(0x345576, 0.63), s * (0.28 + i * 0.1), 0, 0.036, 0.089, 0.32, 0.018);
  }
  disc(satellite, litEdge, 0, 0.303, 0, 0.018, 0.229);
  disc(satellite, foil, 0, 0.428, 0, 0.134, 0.052);
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4,
      r = 1.45 + 0.49 * Math.sin(i * 4.67) ** 2;
    ball(
      root,
      i % 4 ? obsidian : rim,
      r * Math.cos(a),
      r * Math.sin(a),
      Math.sin(i) * 0.7,
      0.036 + 0.094 * Math.sin(i) ** 4,
    );
  }
}

function citrus(root: T.Group) {
  const silver = steel(0xc1c4c8, 0.88, 0.23),
    rind = steel(0xff7c0b, 0.16),
    pith = steel(0xffea9a, 0.06);
  const can = group(root, 0, -0.1, 0, 0.15);
  can.rotation.z = -0.289;
  can.rotation.x = 0.18;
  const label = draw(1536, 940, (c) => {
    c.fillStyle = "#ff6812";
    c.fillRect(0, 0, 1536, 940);
    c.fillStyle = "#ff94ac";
    for (let i = 0; i < 20; i++) {
      c.beginPath();
      c.arc(i * 93, 700 + 145 * Math.sin(i * 0.48), 172, 0, tau);
      c.fill();
    }
    c.translate(768, 430);
    c.rotate(-0.23);
    c.font = "italic 900 248px Georgia";
    c.textAlign = "center";
    c.lineWidth = 29;
    c.strokeStyle = "#e43958";
    c.strokeText("Pulp!", 0, 18, 660);
    c.fillStyle = "#fff4c3";
    c.fillText("Pulp!", 0, 18, 660);
    c.font = "bold 30px monospace";
    c.fillText("O R A N G E", 0, 122);
  });
  const paint = new T.MeshStandardMaterial({ map: label, metalness: 0.29, roughness: 0.32 });
  mesh(can, new T.CylinderGeometry(0.735, 0.735, 2.29, 72, 1, true, -Math.PI), paint);
  for (const side of [-1, 1]) {
    mesh(
      can,
      new T.CylinderGeometry(side > 0 ? 0.62 : 0.735, side > 0 ? 0.735 : 0.62, 0.184, 72),
      rind,
      0,
      1.237 * side,
      0,
    );
    disc(can, silver, 0, side * 1.345, 0, 0.62, 0.053);
    ring(can, silver, 0, side * 1.378, 0, 0.608, 0.034);
  }
  ring(can, silver, 0, 1.398, 0, 0.143, 0.052).scale.x = 0.7;
  for (let k = 0; k < 3; k++) {
    const g = group(
      root,
      [-1.37, 1.25, -1.04][k],
      [0.53, -0.747, -1.27][k],
      [-0.03, 0.316, 0.68][k],
      [-0.36, -0.55, 0.67][k],
    );
    g.rotation.x = [0.45, -0.404, -0.71][k];
    const r = k === 2 ? 0.49 : 0.668;
    disc(g, rind, 0, 0, 0, r, 0.198, "z");
    disc(g, pith, 0, 0, 0.008, r * 0.93, 0.204, "z");
    const pulp = steel(0xff9d09, 0.03, 0.39);
    for (let j = 0; j < 10; j++)
      mesh(g, new T.RingGeometry(0.036, r * 0.842, 12, 1, (j * tau) / 10, 0.585), pulp, 0, 0, 0.116);
  }
  const water = steel(0xffcf88, 0.62, 0.12);
  for (let i = 0; i < 41; i++) {
    const a = i * 2.4,
      r = 1.18 + 0.78 * Math.abs(Math.sin(i * 17));
    ball(
      root,
      water,
      Math.cos(a) * r,
      Math.sin(a) * r,
      0.9 * Math.cos(i * 3),
      0.016 + 0.069 * Math.sin(31 * i) ** 6,
    );
  }
}
function headphones(root: T.Group) {
  const carbon = steel(0x121418, 0.47, 0.283),
    pad = steel(0x08090b, 0.06, 0.83);
  const satin = steel(0x949ba0, 0.815, 0.27);
  const cans = group(root, 0, -0.392, 0, -0.488);
  cans.rotation.z = -0.222;
  const arc = (r: number, t: number, m: T.Material) =>
    mesh(cans, new T.TorusGeometry(r, t, 16, 72, Math.PI), m, 0, 0.48, 0);
  arc(1.237, 0.144, carbon).scale.z = 1.84;
  arc(1.136, 0.106, pad).scale.z = 2.13;
  for (const side of [-1, 1]) {
    const ear = group(cans, side * 1.17, -0.349, 0, side * 0.29);
    disc(ear, carbon, 0, 1.032, 0, 0.113, 0.568);
    disc(ear, satin, 0, 0.903, 0, 0.087, 0.37);
    const g = group(ear);
    g.scale.y = 1.19;
    disc(g, carbon, 0, 0, 0, 0.698, 0.521, "x");
    ring(g, satin, side * 0.202, 0, 0, 0.664, 0.043, "x");
    disc(g, satin, side * 0.274, 0, 0, 0.601, 0.066, "x");
    disc(g, carbon, side * 0.313, 0, 0, 0.559, 0.026, "x");
    ring(g, pad, -side * 0.365, 0, 0, 0.482, 0.205, "x");
    for (let j = 0; j < 10; j++) ring(g, satin, side * 0.327, 0, 0, 0.321 + j * 0.024, 0.004, "x");
    disc(g, carbon, side * 0.344, 0, 0, 0.257, 0.044, "x");
    const emblem = ring(g, satin, side * 0.378, 0, 0, 0.131, 0.021, "x");
    emblem.scale.y = 1.416;
  }
}

function forma(root: T.Group) {
  const mirror = steel(0xd3caff, 0.98, 0.094);
  const knot = mesh(root, new T.TorusKnotGeometry(1.035, 0.372, 220, 36, 2, 3), mirror);
  knot.rotation.x = 0.5;
  knot.rotation.z = 0.721;
  for (let k = 0; k < 13; k++) {
    const a = k * 2.4,
      r = 1.72 + 0.33 * Math.cos(k);
    ball(
      root,
      mirror,
      r * Math.cos(a),
      r * Math.sin(a),
      Math.cos(k * 3) * 0.69,
      0.068 + 0.174 * Math.cos(k * 7) ** 4,
    );
  }
}
function fragrance(root: T.Group) {
  const g = group(root, 0, -0.25, 0, 0.33);
  const glass = new T.MeshStandardMaterial({
    color: 0x47bfff,
    transparent: true,
    opacity: 0.38,
    metalness: 0.55,
    roughness: 0.1,
    depthWrite: false,
  });
  const ice = steel(0x95deff, 0.64, 0.13),
    silver = steel(0xc7d3e4, 0.923, 0.195);
  box(g, steel(0x037ac6, 0.54, 0.22), 0, -0.1, 0, 1.76, 1.92, 0.76, 0.148);
  box(g, glass, 0, -0.084, 0, 2.082, 2.302, 1.069, 0.19);
  box(g, ice, 0, -1.209, 0, 2.023, 0.176, 1.015, 0.055);
  for (const s of [-1, 1]) box(g, ice, s * 0.951, -0.13, 0.441, 0.056, 1.995, 0.078, 0.024);
  disc(g, silver, 0, 1.065, 0, 0.381, 0.212);
  disc(g, silver, 0, 1.561, 0, 0.606, 0.79);
  ring(g, ice, 0, 1.192, 0, 0.597, 0.019);
  textPanel(g, "N I V A L", "#ffffff", 0, 0.087, 0.553, 1.49, 0.281, true);
  textPanel(g, "EAU DE PARFUM", "#efffff", 0, -0.669, 0.56, 1.23, 0.102);
  const shard = steel(0x58b4eb, 0.73, 0.19);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.41;
    const rock = mesh(
      root,
      new T.OctahedronGeometry(0.114 + 0.128 * Math.sin(i) ** 2),
      shard,
      Math.sin(a) * 1.822,
      Math.cos(a) * 1.76,
      -0.87 * Math.sin(i * 5),
    );
    rock.scale.y = 2.17;
    rock.rotation.z = a;
  }
}
const models = [courtyard, tea, eclipse, citrus, headphones, forma, fragrance];
export function installation(parent: T.Group, id: number, side: number) {
  const obj = group(parent, 0.93 * side, 2.296, 0.62);
  models[id - 2](obj);
  batch(obj);
  return obj;
}
