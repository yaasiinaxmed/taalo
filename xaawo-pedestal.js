import * as T from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import helvetiker from "three/examples/fonts/helvetiker_bold.typeface.json";
import { group, mesh, mat, box, cyl, oval, rod, texture } from "./geometry";
import { mineral } from "./landmarks";
import { xaawoBase, xaawoFigure } from "./xaawo";

function stone(color, grain, draw) {
  const m = mineral(color, grain, draw);
  m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
  m.bumpScale = 0.007;
  return m;
}

// Plan in metres. The half-round end faces the garden (+Z). Each course
// extends back to a square landing on the staircase side.
function course(p, m, y, h, radius, nose, rear, bevel = 0.008) {
  const plan = new T.Shape();
  plan.moveTo(-radius, -rear);
  plan.lineTo(-radius, -nose);
  plan.absarc(0, -nose, radius, Math.PI, 2 * Math.PI, false);
  plan.lineTo(radius, -rear);
  plan.closePath();
  const geo = new T.ExtrudeGeometry(plan, {
    depth: h - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 27,
  });
  geo.rotateX(-Math.PI / 2);
  mesh(p, geo, m, 0, y + bevel, 0);
}

// A trapezoidal stone slab with independently sized upper and lower faces.
function slab(p, m, y, h, z, bottom, top, shift = 0) {
  const geo = new T.BoxGeometry(1, h, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const upper = pos.getY(i) > 0;
    const [w, d] = upper ? top : bottom;
    pos.setX(i, pos.getX(i) * w);
    pos.setZ(i, pos.getZ(i) * d + (upper ? shift : 0));
  }
  geo.computeVertexNormals();
  mesh(p, geo, m, 0, y + h / 2, z);
}

function foundation(p, ivory) {
  slab(p, stone("#deddd8", 0.07), 0, 0.69, -0.76, [6.5, 8.1], [4.9, 6.5]);
  const letters = new TextGeometry("XAAWO TAAKO", {
    font: new FontLoader().parse(helvetiker),
    size: 0.53,
    depth: 0.055,
    bevelSize: 0.006,
    bevelThickness: 0.005,
    bevelSegments: 2,
    curveSegments: 8,
  });
  letters.center();
  letters.computeBoundingBox();
  const label = mesh(
    p,
    letters,
    mat(0x504b43, 0.33, 0.49),
    2.868,
    0.366,
    -0.76,
  );
  label.scale.x =
    5.99 / (letters.boundingBox.max.x - letters.boundingBox.min.x);
  label.rotation.set(-Math.atan2(0.8, 0.69), Math.PI / 2, 0, "YXZ");

  const marble = stone("#626b67", 0.28, (c, w, h) => {
    for (let n = 0; n < 48; n++) {
      c.beginPath();
      for (let j = 0; j <= h; j += 4)
        c.lineTo(
          n * 12 +
            13 * Math.sin(j / 40 + n) +
            8 * Math.sin(j / 13 + n * 2) +
            2 * Math.cos(j / 3),
          j,
        );
      c.lineWidth = 1 + (n % 7);
      c.strokeStyle = n % 4 ? "#f4f5f054" : "#212b2b7a";
      c.stroke();
    }
  });
  marble.roughness = 0.42;
  marble.map.repeat.set(0.77, 1.5);
  const tread = stone("#c0bfb4", 0.12);
  for (let i = 0; i < 4; i++) {
    const y = 0.69 + i * 0.18,
      radius = 2.12 - i * 0.257;
    course(p, marble, y, 0.153, radius, 0.08, -3.68);
    course(p, tread, y + 0.153, 0.027, radius + 0.015, 0.08, -3.69, 0.004);
  }
  // The central smooth white strip bridges the curved marble risers.
  slab(p, ivory, 0.866, 0.554, 1.68, [1.05, 1.08], [0.87, 0.32], -0.34);
  slab(p, ivory, 0.025, 0.68, 2.885, [1.38, 0.87], [1.38, 0.108], -0.444);
}

function tower(p, limestone, ivory, brass) {
  const inset = stone("#96724a", 0.13);
  const seam = mat(0x978776);
  const stud = mat(0x302b25, 0.56, 0.42);
  // Two recessed bronze bands wrap around the lower drum.
  for (const [y, h, rad, m] of [
    [1.41, 0.268, 0.821, limestone],
    [1.678, 0.175, 0.665, inset],
    [1.853, 0.189, 0.821, limestone],
    [2.042, 0.175, 0.665, inset],
    [2.217, 0.273, 0.821, limestone],
    [2.49, 0.092, 0.855, ivory],
  ])
    course(p, m, y, h, rad, 0.245, -1.61);
  box(p, limestone, 0, 1.954, -0.765, 1.646, 1.084, 1.681);
  course(p, seam, 2.582, 1.638, 0.447, 0.467, -1.062);
  for (let j = 0; j < 4; j++) {
    const y = 2.582 + j * 0.41;
    course(p, limestone, y, 0.401, 0.465, 0.467, -1.075);
  }
  course(p, ivory, 4.222, 0.461, 0.407, 0.466, -1.05);
  course(p, inset, 4.683, 0.048, 0.455, 0.47, -1.125);
  course(p, limestone, 4.731, 0.12, 0.528, 0.47, -1.189);
  course(p, ivory, 4.851, xaawoBase - 0.056 - 4.851, 0.535, 0.47, -1.2);
  for (const s of [-1, 1]) {
    // Broad panels and four dark square fixings on each face.
    for (const [x, y, z, h, d, m] of [
      [0.854, 1.873, -0.754, 0.833, 1.252, brass],
      [0.503, 3.323, -0.244, 1.461, 1.265, ivory],
    ]) {
      box(p, m, x * s, y, z, 0.075, h, d);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const cy = y + a * (h / 2 - 0.135),
            cz = z + b * (d / 2 - 0.137);
          box(p, stud, (x + 0.052) * s, cy, cz, 0.046, 0.095, 0.095);
          oval(p, stud, (x + 0.077) * s, cy, cz, 0.02, 0.032, 0.032);
        }
    }
  }
  box(
    p,
    mat(0x39352e, 0.36, 0.43),
    0,
    xaawoBase - 0.028,
    0,
    0.84,
    0.056,
    0.657,
  );
}

function staircase(p, limestone, ivory, brass) {
  const rise = (2.582 - 1.41) / 8,
    run = 0.241;
  for (let j = 0; j < 8; j++) {
    const h = rise * (j + 1);
    const z = -1.61 - (7.5 - j) * run;
    box(p, limestone, 0, 1.41 + h / 2, z, 1.31, h, run);
    box(p, ivory, 0, 1.41 + h - 0.012, z, 1.332, 0.026, run + 0.016);
  }
  const pitch = Math.atan2(7 * rise, 8 * run);
  const length = Math.hypot(7 * rise, 8 * run);
  for (const s of [-1, 1]) {
    const x = 0.591 * s;
    for (const [z, base] of [
      [-1.59, 2.582],
      [-3.54, 1.41],
    ]) {
      box(p, limestone, x, base + 0.487, z, 0.108, 0.974, 0.112);
      box(p, ivory, x, base + 0.97, z, 0.134, 0.048, 0.14);
    }
    const z = -1.61 - 4 * run;
    box(p, brass, x, 2.47, z, 0.068, 0.706, length).rotation.x = -pitch;
    for (const y of [2.819, 2.944])
      box(p, ivory, x, y, z, 0.096, 0.052, length).rotation.x = -pitch;
    for (let j = 0; j < 22; j++) {
      const dz = (j - 10.5) * 0.084;
      rod(
        p,
        limestone,
        [x, 2.866 + dz * Math.tan(pitch), z + dz - 0.035],
        [x, 2.893 + dz * Math.tan(pitch), z + dz + 0.035],
        0.017,
      );
    }
  }
}

function approach(p, ivory) {
  const path = texture(512, 1024, (c, w, h) => {
    c.fillStyle = "#8b7665";
    c.fillRect(0, 0, w, h);
    const colors = [
      "#c68f73",
      "#d5a180",
      "#b18b78",
      "#be997c",
      "#d2ad8c",
      "#aa7760",
    ];
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 16; j++) {
        c.save();
        c.translate(i * 64 + 32, j * 64 + 32);
        c.fillStyle = colors[(i * 17 + j * 7 + i * j) % 6];
        c.beginPath();
        for (let k = 0; k < 4; k++) {
          c.lineTo(-31, -31);
          c.lineTo(-15, -31);
          c.quadraticCurveTo(0, k % 2 ? -18 : -44, 15, -31);
          c.rotate(Math.PI / 2);
        }
        c.closePath();
        c.fill();
        c.strokeStyle = "#f2dac291";
        c.stroke();
        c.restore();
      }
  });
  path.wrapT = T.RepeatWrapping;
  path.repeat.y = 2;
  const paving = new T.MeshStandardMaterial({ map: path, roughness: 0.87 });
  mesh(p, new T.PlaneGeometry(1.37, 5.48), paving, 0, 0.035, 6.02).rotation.x =
    -Math.PI / 2;
  const lamp = new T.MeshStandardMaterial({
    color: 0x78e2be,
    emissive: 0x36ae8a,
    emissiveIntensity: 0.74,
    roughness: 0.29,
  });
  const black = mat(0x373934, 0.36),
    soil = stone("#755039", 0.3);
  const foliage = [0x516134, 0x324425, 0x718643].map((c) => mat(c));
  const flowers = [mat(0xe88042), mat(0xf3c694)];
  for (const s of [-1, 1]) {
    box(p, ivory, s * 0.754, 0.072, 6.02, 0.14, 0.144, 5.5);
    box(p, soil, s * 1.31, 0.03, 5.99, 0.97, 0.06, 5.4);
    box(p, ivory, s * 1.84, 0.052, 5.99, 0.095, 0.106, 5.4);
    for (let i = 0; i < 3; i++) {
      const z = 3.58 + 2.38 * i;
      cyl(p, black, s * 0.755, 0.193, z, 0.062, 0.103);
      cyl(p, ivory, s * 0.755, 0.244, z, 0.082, 0.032);
      oval(p, lamp, s * 0.755, 0.342, z, 0.086, 0.13, 0.086);
    }
    for (let i = 0; i < 29; i++) {
      const x = s * (1.29 + 0.227 * Math.sin(i * 2.6)),
        z = 3.54 + i * 0.171;
      const h = 0.2 + 0.09 * Math.sin(i * 4.72);
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4;
        const leaf = mesh(
          p,
          new T.SphereGeometry(1, 6, 4),
          foliage[j % 3],
          x + 0.082 * Math.sin(a),
          0.115,
          z + 0.082 * Math.cos(a),
        );
        leaf.scale.set(0.047, h * 0.66, 0.065);
        leaf.rotation.set(0.87, a, 0, "YXZ");
      }
      if (i % 3)
        oval(p, flowers[i % 2], x, 0.15 + h * 0.45, z, 0.057, 0.063, 0.061);
    }
  }
}

export function xaawo(p, photo) {
  const limestone = stone("#d5bc96", 0.105),
    ivory = stone("#e4d7c1", 0.084);
  const brass = stone("#b88b52", 0.1);
  brass.metalness = 0.31;
  brass.roughness = 0.52;
  foundation(p, ivory);
  tower(p, limestone, ivory, brass);
  staircase(p, limestone, ivory, brass);
  approach(p, ivory);
  xaawoFigure(group(p, 0, xaawoBase, 0), photo);
}
