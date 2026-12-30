import { streetZ, residenceZ } from "./district";
import * as T from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import helvetiker from "three/examples/fonts/helvetiker_bold.typeface.json";
import {
  group,
  mesh,
  box,
  cyl,
  mat,
  oval,
  stone,
  rim,
  gold,
  star,
  batch,
} from "./geometry";

export const gateZ = 32;
export const museumNames = [
  "Madxafka Qaranka Taalooyinka",
  "National Museum of Monuments",
];
const font = new FontLoader().parse(helvetiker);
const ocean = mat(0x114c71, 0.17, 0.42),
  teal = mat(0x178c98, 0.23, 0.43);
const ivory = mat(0xfff8e5),
  timber = mat(0x643424),
  glass = mat(0x235068, 0.23);
const lettering = new T.MeshStandardMaterial({
  color: 0xfff2cc,
  metalness: 0.18,
  roughness: 0.42,
  emissive: 0xffd690,
  emissiveIntensity: 0.32,
});
const lantern = new T.MeshStandardMaterial({
  color: 0xffe9b3,
  emissive: 0xffc058,
  emissiveIntensity: 1.4,
});
export function inscription(p, text, width, size, y, z = 1.348) {
  const geo = new TextGeometry(text.toUpperCase(), {
    font,
    size,
    depth: 0.074,
    curveSegments: 5,
    bevelThickness: 0.009,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  geo.center();
  geo.computeBoundingBox();
  const letters = mesh(p, geo, lettering, 0, y, z);
  letters.scale.x = width / (geo.boundingBox.max.x - geo.boundingBox.min.x);
}
export function arch(p, x, radius, side, spring, height, depth) {
  const path = new T.Shape();
  path.moveTo(-side, 0);
  path.lineTo(-side, height);
  path.lineTo(side, height);
  path.lineTo(side, 0);
  path.lineTo(radius, 0);
  path.absarc(0, spring, radius, 0, Math.PI, false);
  path.lineTo(-radius, 0);
  path.closePath();
  mesh(
    p,
    new T.ExtrudeGeometry(path, {
      depth,
      bevelEnabled: false,
      curveSegments: 30,
    }),
    stone,
    x,
    0,
    -depth / 2,
  );
  for (const [offset, r, m] of [
    [0.09, 0.084, rim],
    [0.24, 0.054, gold],
  ]) {
    mesh(
      p,
      new T.TorusGeometry(radius + offset, r, 8, 48, Math.PI),
      m,
      x,
      spring,
      depth / 2 + 0.015,
    );
    for (const s of [-1, 1])
      box(
        p,
        m,
        x + s * (radius + offset),
        spring / 2,
        depth / 2 + 0.012,
        2 * r,
        spring,
        0.11,
      );
  }
}
export function entrance(scene, register) {
  const p = group(scene, 0, 0, gateZ);
  arch(p, 0, 3.77, 8.62, 3.84, 8.02, 2.0);
  for (const s of [-1, 1]) {
    const x = s * 6.3;
    box(p, rim, x, 3.98, 1.05, 3.76, 7.94, 0.16);
    box(p, ivory, x, 4.02, 1.16, 3.52, 7.65, 0.12);
    // A tall recessed window with a fanlight above the timber shutters.
    box(p, ocean, x, 3.05, 1.253, 2.07, 3.9, 0.1);
    cyl(p, ocean, x, 5, 1.253, 1.035, 0.1).rotation.x = Math.PI / 2;
    for (let j = -3; j <= 3; j++)
      box(p, teal, x + 0.284 * j, 3.05, 1.34, 0.235, 3.81, 0.075);
    for (const j of [1.32, 2.87, 4.82])
      box(p, gold, x, j, 1.4, 2.02, 0.054, 0.035);
    for (let j = -3; j <= 3; j++) {
      const a = (j * Math.PI) / 7;
      box(
        p,
        gold,
        x + 0.49 * Math.sin(a),
        5 + 0.49 * Math.cos(a),
        1.329,
        0.035,
        0.99,
        0.04,
      ).rotation.z = -a;
    }
    box(p, rim, x, 1.023, 1.37, 2.42, 0.21, 0.45);
    for (let j = 0; j < 2; j++) {
      const dx = s * (4.59 + j * 3.35);
      cyl(p, ivory, dx, 3.98, 1.43, 0.226, 7.8, 0.277);
      for (const y of [0.38, 7.56]) {
        cyl(p, rim, dx, y, 1.43, 0.375, 0.53);
        cyl(p, gold, dx, y + 0.27, 1.43, 0.36, 0.065);
      }
    }
    for (const y of [0.41, 6.93]) {
      box(p, gold, x, y, 1.26, 0.66, 0.66, 0.13).rotation.z = Math.PI / 4;
      box(p, ocean, x, y, 1.334, 0.49, 0.49, 0.095).rotation.z = Math.PI / 4;
      star(p, x, y, 1.396, 0.212, ivory);
    }
    // Open carved doors are set against the inside of the arch.
    const door = group(p, s * 3.69, 0, -0.86);
    door.rotation.y = s * 0.2;
    box(door, timber, 0, 1.9, 1.71, 0.17, 3.8, 3.42);
    for (let j = 0; j < 5; j++)
      box(door, gold, -s * 0.094, 0.34 + j * 0.77, 1.7, 0.045, 0.051, 3.38);
    for (let j = 0; j < 4; j++)
      arch(p, s * (10.78 + 4.32 * j), 1.61, 2.16, 3.04, 5.65, 1.27);
    box(p, teal, s * 17.26, 5.7, 0, 17.29, 0.13, 1.74);
    box(p, ivory, s * 17.26, 5.9, 0, 17.38, 0.28, 1.93);
    box(p, stone, s * 9.12, 4.25, 0, 1.32, 8.5, 2.34);
    for (const y of [0.22, 7.62, 8.41])
      box(p, rim, s * 9.12, y, 0, 1.6, 0.26, 2.6);
    oval(p, teal, s * 9.12, 8.55, 0, 0.77, 0.92, 1.12);
    cyl(p, gold, s * 9.12, 9.62, 0, 0.057, 0.67);
    oval(p, gold, s * 9.12, 9.98, 0, 0.13, 0.13, 0.13);
    cyl(p, timber, s * 4.08, 1.48, 3.75, 0.063, 2.96, 0.12);
    cyl(p, gold, s * 4.08, 2.99, 3.75, 0.273, 0.13);
    cyl(p, lantern, s * 4.08, 3.37, 3.75, 0.25, 0.65, 0.183, 8);
    cyl(p, ocean, s * 4.08, 3.84, 3.75, 0.04, 0.31, 0.39, 8);
  }
  box(p, stone, 0, 9.37, 0, 17.24, 2.72, 2.28);
  box(p, gold, 0, 9.375, 1.159, 16.92, 2.411, 0.127);
  box(p, ocean, 0, 9.375, 1.239, 16.77, 2.264, 0.144);
  inscription(p, museumNames[0], 15.62, 0.831, 9.827);
  inscription(p, museumNames[1], 11.23, 0.547, 8.831);
  for (const s of [-1, 1])
    box(p, gold, 6.8 * s, 8.84, 1.33, 1.46, 0.037, 0.045);
  for (const y of [8.011, 10.737]) box(p, rim, 0, y, 0, 17.68, 0.195, 2.986);
  box(p, ivory, 0, 10.992, 0, 17.49, 0.32, 2.59);
  for (let j = -12; j <= 12; j++)
    box(p, stone, 0.67 * j, 11.32, 0.1, 0.392, 0.384, 1.78);
  for (const [r, z, m] of [
    [1.085, 1.4, gold],
    [0.986, 1.51, ocean],
    [0.862, 1.58, teal],
  ])
    cyl(p, m, 0, 11.452, z, r, 0.154).rotation.x = Math.PI / 2;
  star(p, 0, 11.452, 1.676, 0.698, ivory);
  register(p);
  const light = new T.PointLight(0xffdc9b, 0, 18);
  light.position.set(0, 9.78, gateZ + 5.64);
  scene.add(light);
  return (night) => {
    light.intensity = night ? 58 : 0;
  };
}

// Simple repeated shapes keep the villa district inexpensive to render.
const facades = [ivory, mat(0xf5e0c2), mat(0xe2ece9), mat(0xeed2ba)];
const shutters = [teal, mat(0x356079), mat(0x488a7d), mat(0x875747)];
const terracotta = mat(0xb86146),
  clay = mat(0xcb805e);
function villa(p, x, z, yaw, n) {
  const home = group(p, x, 0, z);
  home.rotation.y = yaw;
  const m = facades[n % 4],
    trim = shutters[(n * 3 + 1) % 4],
    levels = n % 5 === 1 ? 1 : n % 5 === 3 ? 3 : 2;
  const w = 9.8,
    h = levels * 3.24;
  box(home, m, 0, h / 2, 0, w, h, 7.4);
  for (let level = 0; level < levels; level++) {
    const y = level * 3.24;
    box(home, ivory, 0, y + 3.172, 0, w + 0.35, 0.22, 7.78);
    for (const side of [-1, 1]) {
      for (let j = -2; j <= 2; j++) {
        const door = side === 1 && j === 0;
        const a = 2 * j;
        box(
          home,
          door ? timber : glass,
          a,
          y + (door ? 1.25 : 1.69),
          side * 3.724,
          1.01,
          door ? 2.5 : 1.597,
          0.1,
        );
        box(home, ivory, a, y + 2.57, side * 3.797, 1.52, 0.126, 0.184);
        if (!door) {
          for (const t of [-1, 1])
            box(
              home,
              trim,
              a + t * 0.694,
              y + 1.69,
              side * 3.8,
              0.32,
              1.61,
              0.11,
            );
          box(home, stone, a, y + 0.882, side * 3.836, 1.49, 0.1, 0.26);
        }
      }
      for (const j of [-1, 0, 1])
        box(home, glass, side * 4.92, y + 1.7, j * 2, 0.09, 1.52, 0.91);
    }
    box(home, ivory, 0, y + 3.09, 4.56, 7.3, 0.21, 1.86);
    for (const j of [-3.4, -1.29, 1.29, 3.4])
      cyl(home, stone, j, y + 1.53, 5.22, 0.128, 3.04, 0.16, 8);
    if (level > 0) {
      for (let j = -10; j <= 10; j++)
        box(home, trim, j * 0.33, y + 0.43, 5.25, 0.063, 0.98, 0.063);
      box(home, trim, 0, y + 0.94, 5.25, 7.09, 0.12, 0.116);
    }
  }
  if (n % 3 === 0) {
    const roof = new T.CylinderGeometry(1, 1, 2.16, 4);
    const pos = roof.attributes.position;
    roof.rotateY(Math.PI / 4);
    for (let i = 0; i < pos.count; i++) {
      const top = pos.getY(i) > 0;
      pos.setX(i, pos.getX(i) * (top ? 2.6 : 7.66));
      pos.setZ(i, pos.getZ(i) * (top ? 0.012 : 6.23));
    }
    roof.computeVertexNormals();
    mesh(home, roof, n % 2 ? clay : terracotta, 0, h + 1.085, 0.12);
  } else {
    for (const s of [-1, 1]) {
      box(home, m, s * 4.86, h + 0.29, 0, 0.18, 0.59, 7.49);
      box(home, m, 0, h + 0.29, 3.64 * s, w, 0.59, 0.18);
    }
    box(home, m, 2, h + 1.04, -1.6, 3.62, 2.08, 2.89);
    box(home, ivory, 2, h + 2.15, -1.6, 3.92, 0.22, 3.1);
    cyl(home, trim, -2.42, h + 0.83, -1.66, 0.903, 1.62, 0.903, 12);
  }
  box(home, rim, 0, 0.11, 4.91, 7.56, 0.22, 3.3);
  box(home, stone, 0, 0.04, 7.47, 2.43, 0.08, 2.1);
  for (const s of [-1, 1]) {
    box(home, ivory, s * 4.25, 0.391, 8.43, 5.68, 0.782, 0.264);
    box(home, trim, s * 4.25, 0.83, 8.43, 5.83, 0.11, 0.333);
  }
}

export function neighborhood(scene, register, palm) {
  const green = mat(0x79a855),
    hedge = mat(0x4e823c),
    road = mat(0x828888),
    curbs = mat(0xd1c8b7);
  const greens = [hedge, mat(0x356b43), mat(0x89b044), mat(0x629e4a)];
  const land = group(scene);
  // Keep a clear belt of public gardens between the plaza and the villas.
  box(land, green, 0, -0.256, 0, 950, 0.32, 950);
  for (const z of [42, -139]) {
    box(land, curbs, 0, -0.087, z, 214, 0.09, 7.5);
    box(land, road, 0, -0.064, z, 214, 0.08, 5.3);
  }
  for (const s of [-1, 1]) {
    for (const x of [39, 64, 90]) {
      box(land, curbs, s * x, -0.084, -15, 7.5, 0.086, 251);
      box(land, road, s * x, -0.055, -15, 5.3, 0.079, 251);
    }
  }
  box(land, curbs, 0, -0.079, 58.62, 17.6, 0.089, 52.7);
  box(land, rim, 0, 0.014, 45.34, 7.6, 0.045, 45.2);
  for (let i = 0; i < 30; i++) {
    const z = 23.5 + 1.5 * i;
    box(land, stone, 0, 0.042, z, 7.6, 0.012, 1.479);
    for (const s of [-1, 1]) {
      box(land, teal, s * 2.748, 0.052, z, 0.339, 0.009, 0.339).rotation.y =
        Math.PI / 4;
      box(land, rim, s * 2.748, 0.052, z + 0.73, 0.25, 0.009, 0.25).rotation.y =
        Math.PI / 4;
    }
  }
  for (const s of [-1, 1]) {
    box(land, teal, s * 3.52, 0.046, 45.34, 0.126, 0.03, 45.2);
    box(land, rim, s * 3.289, 0.046, 45.34, 0.19, 0.03, 45.2);
    for (let j = 0; j < 12; j++) {
      const z = 34.1 + j * 2.82;
      box(land, hedge, s * 5.75, 0.29, z, 2.89, 0.61, 2.67);
      box(land, stone, s * 4.18, 0.117, z, 0.23, 0.3, 2.82);
      for (let k = 0; k < 4; k++) {
        const x = s * (4.87 + 0.55 * k),
          a = j * 1.22 + k * 4;
        mesh(
          land,
          new T.IcosahedronGeometry(0.35, 1),
          greens[(j + k) % 4],
          x,
          0.64,
          z + 0.48 * Math.sin(a),
        );
        if (k % 2 === 0)
          mesh(
            land,
            new T.IcosahedronGeometry(0.165),
            j % 2 ? clay : ivory,
            x,
            0.934,
            z + 0.48 * Math.sin(a),
          );
      }
      if (j % 3 === 0) {
        box(land, rim, s * 4.23, 0.448, z, 0.446, 0.94, 0.446);
        oval(land, lantern, s * 4.23, 1.067, z, 0.198, 0.248, 0.198);
      }
    }
  }
  boulevard(land, curbs);
  batch(land);
  let seed = 37;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function tree(g, x, z, h) {
    cyl(g, timber, x, h * 0.32, z, 0.106, 0.64 * h, 0.245, 7);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = 0.219 * h * (0.8 + random() * 0.54);
      mesh(
        g,
        new T.DodecahedronGeometry(r),
        greens[i % 4],
        x + Math.sin(a) * r * 0.697,
        h * (0.59 + random() * 0.28),
        z + Math.cos(a) * r * 0.697,
      );
    }
  }
  for (const s of [-1, 1]) {
    // Independently batched villa rows let the orbit camera pass through them.
    for (const [k, x] of [51, 76].entries()) {
      const row = group(scene);
      for (const [i, z] of [
        -121, -102, -83, -65, -36, -18, 0, 21, 55, 76,
      ].entries()) {
        villa(row, x * s, z, (-s * Math.PI) / 2, i + k + Number(s > 0));
        tree(row, (x - 4.56) * s, z + 6.45, 5 + random() * 4);
        tree(row, (x + 1.83) * s, z + 6.17, 4 + random() * 3);
      }
      register(row);
    }
    const lane = group(scene);
    for (let n = 0; n < 2; n++)
      for (let j = 0; j < 2; j++) {
        const x = (15.2 + n * 17) * s,
          z = 55.3 + 21 * j;
        villa(lane, x, z, Math.PI, n + j + (s > 0 ? 0 : 2));
        tree(lane, x + s * 6, z - 5, 5.61 + random() * 2);
      }
    register(lane);
    const gardens = group(scene);
    for (let j = 0; j < 12; j++) {
      tree(
        gardens,
        s * (32.85 + random() * 2),
        -26.8 + j * 5.3,
        4.61 + random() * 3,
      );
      tree(
        gardens,
        s * (27.43 + random() * 2),
        -27.3 + j * 5.5,
        4.1 + random() * 3,
      );
    }
    for (let j = 0; j < 6; j++)
      tree(gardens, s * (14.62 + j * 3.64), 37.1, 4.3 + random() * 3.64);
    for (let j = 0; j < 4; j++)
      palm(gardens, s * 11.68, 37.25 + 7.2 * j, 7.38 + random() * 1.62);
    register(gardens);
    const park = group(scene);
    for (let j = 0; j < 16; j++) {
      tree(park, s * (31 + random() * 3), -63 - j * 4.68, 6.5 + random() * 4);
      if (Math.abs(-89 + j * 7.4 - streetZ) > 8)
        tree(
          park,
          s * (42.74 + random() * 2),
          -89 + j * 7.4,
          5 + random() * 3.5,
        );
    }
    for (const x of [10, 17, 24, 31, 48, 55, 72, 80]) {
      for (const offset of [-10, 10])
        tree(park, s * x, streetZ + offset, 4.3 + random() * 2.2);
    }
    const rearTrees = group(scene);
    for (let j = 0; j < 38; j++) {
      const x = s * (2 + j * 2.83);
      tree(rearTrees, x, residenceZ - 26 - random() * 10, 6 + random() * 6);
      tree(rearTrees, x, residenceZ - 39 - random() * 11, 6 + random() * 7);
      if (Math.abs(-93 + j * 4.92 - streetZ) > 8)
        tree(park, s * (97 + random() * 8), -93 + j * 4.92, 6 + random() * 5);
    }
    for (let j = 0; j < 32; j++) {
      const z = -142 + j * 6.82;
      if (Math.abs(z - streetZ) > 10) {
        tree(park, s * (101 + random() * 7), z, 7 + random() * 5);
        tree(park, s * (115 + random() * 7), z, 9 + random() * 6);
      }
    }
    register(park);
    register(rearTrees);
  }
}

// The public boulevard crosses the older residential streets. Leave breaks in
// the raised kerbs for the intersections and the Villa approach.
function boulevard(land, curbs) {
  const road = group(land, 0, 0, streetZ),
    asphalt = mat(0x515b66),
    paint = mat(0xf9f6e9),
    metal = mat(0x34404a, 0.35);
  box(road, asphalt, 0, -0.041, 0, 460, 0.09, 11);
  for (let x = -225; x < 226; x += 5) {
    if ([39, 64, 90].some((j) => Math.abs(Math.abs(x) - j) < 5)) continue;
    box(road, paint, x, 0.01, 0, 2.7, 0.01, 0.15);
  }
  for (const s of [-1, 1]) {
    for (const [a, b] of [
      [5, 36.35],
      [41.65, 61.35],
      [66.65, 87.35],
      [92.65, 230],
    ]) {
      const mid = (s * (a + b)) / 2;
      for (const side of [-1, 1]) {
        box(road, curbs, mid, -0.012, side * 6.62, b - a, 0.16, 2.24);
        box(road, stone, mid, 0.036, side * 5.6, b - a, 0.15, 0.2);
        box(road, paint, mid, 0.009, side * 5.04, b - a, 0.01, 0.105);
      }
    }
    for (const x of [34, 44, 59, 69, 85, 95])
      for (let i = -5; i <= 5; i++)
        box(road, paint, s * x, 0.012, i * 0.95, 2.25, 0.012, 0.47);
    for (const x of [14, 30, 52, 75, 100])
      for (const side of [-1, 1]) {
        cyl(road, metal, x * s, 2.98, side * 6.14, 0.07, 6, 0.14, 8);
        box(road, metal, x * s, 6, side * 5.35, 0.26, 0.18, 1.84);
        box(road, lantern, x * s, 5.88, side * 4.88, 0.23, 0.08, 0.89);
      }
  }
  box(road, curbs, 0, -0.012, 6.62, 10, 0.16, 2.24);
  box(road, curbs, 0, -0.033, 12.5, 5, 0.15, 10);
}
