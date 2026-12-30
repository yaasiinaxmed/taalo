import * as T from "three";
import {
  group,
  box,
  cyl,
  oval,
  rod,
  mesh,
  mat,
  stone,
  rim,
  gold,
  star,
  batch,
} from "./geometry";
import { flags, cloth } from "./sculpture";
import { mineral } from "./landmarks";
import { arch, inscription } from "./museum";
import { residenceZ, villaGateZ, streetZ } from "./district";

const bronze = mat(0x594036, 0.24),
  frame = mat(0x211e22, 0.32, 0.31),
  glass = mat(0x243f55, 0.28, 0.22),
  skyGlass = mat(0x3e5b70, 0.22, 0.28),
  steel = mat(0x728290, 0.36, 0.36),
  seam = mat(0x485563, 0.3),
  blue = mat(0x328ecc),
  plaster = mat(0xf4f4ed),
  oak = mat(0x6c3721),
  foliage = [mat(0x29643c), mat(0x498040), mat(0x729b45)],
  leaves = mat(0x872f3c),
  lamp = mat(0xffecc6);
lamp.emissive.set(0xffb755);

function facing(base, rows, cols) {
  return mineral(base, 0.056, (c, w, h) => {
    c.strokeStyle = "#251c163a";
    c.lineWidth = 1.25;
    for (let k = 0; k < rows; k++) {
      const y = (k * h) / rows;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
      for (let j = 0; j < cols; j++) {
        const x = ((j + 0.5 * (k % 2)) * w) / cols;
        c.fillStyle = "#231c1428";
        c.fillRect(x, y, 0.9, h / rows);
      }
    }
  });
}

function flagstaff(p, x, y, z, h, scale) {
  cyl(p, bronze, x, y + h / 2, z, 0.049, h, 0.081, 12);
  oval(p, gold, x, h + y, z, 0.11, 0.13, 0.11);
  const flag = mesh(
    p,
    new T.PlaneGeometry(2, 1.2, 24, 8),
    cloth,
    x,
    h + y - scale * 0.68,
    z,
  );
  flag.geometry.translate(1, 0, 0);
  flag.scale.setScalar(scale);
  flags.push(flag);
}

// A low standing-seam hip roof with mitred corners and a deep fascia.
function roof(p, y, z, w, d, rise) {
  const g = group(p, 0, y, z);
  box(g, frame, 0, -0.14, 0, w, 0.28, d);
  box(g, steel, 0, 0, 0, w + 0.1, 0.19, d + 0.1);
  const slope = new T.BoxGeometry(w, rise, d);
  const pos = slope.attributes.position,
    run = d * 0.44;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < 0) continue;
    pos.setX(i, pos.getX(i) * (1 - (2 * run) / w));
    pos.setZ(i, pos.getZ(i) * (1 - (2 * run) / d));
  }
  slope.computeVertexNormals();
  mesh(g, slope, steel, 0, rise / 2, 0);
  for (const s of [-1, 1]) {
    for (const flip of [false, true]) {
      const span = flip ? d : w,
        depth = flip ? w : d;
      for (let j = 0; j < span / 1.05; j++) {
        const x = (j + 0.5) * 1.05 - span / 2;
        const t = Math.min(span / 2 - Math.abs(x), run);
        const a = (s * depth) / 2,
          b = s * (depth / 2 - t),
          h = (rise * t) / run;
        rod(
          g,
          seam,
          flip ? [a, 0, x] : [x, 0, a],
          flip ? [b, h, x] : [x, h, b],
          0.024,
          0.024,
          5,
        );
      }
    }
  }
}

function windowBay(p, x, z, upper = false, y = upper ? 8.15 : 2.4) {
  const h = upper ? 4.44 : 2.69,
    w = upper ? 2.14 : 1.14;
  if (!upper) box(p, rim, x, y, z + 0.055, w + 0.38, h + 0.4, 0.24);
  box(p, frame, x, y, z + 0.151, w + 0.14, h + 0.16, 0.2);
  for (const s of [-1, 1]) {
    if (upper) box(p, frame, x + s * 1.21, y, z + 0.24, 0.135, 5.32, 0.46);
    if (upper || s === 1) {
      const cx = upper ? x + 0.54 * s : x,
        width = upper ? 0.95 : 1.02;
      box(p, glass, cx, y, z + 0.265, width, h, 0.06);
      box(p, skyGlass, cx, y + h * 0.185, z + 0.299, width, h * 0.575, 0.02);
      for (const n of [-0.11, 0.41])
        box(p, frame, cx, y + h * n, z + 0.317, width + 0.02, 0.073, 0.06);
    }
  }
}

function residenceExterior(p) {
  const limestone = facing("#dac6aa", 8, 19),
    panels = facing("#402e2b", 22, 0),
    surround = facing("#d6c1a4", 8, 8);
  box(p, limestone, 0, 2.71, 0, 31, 5.42, 15);
  box(p, panels, 0, 8.12, 0, 34, 5.46, 16.8);
  box(p, frame, 0, 5.38, 0, 34.12, 0.17, 16.94);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = s * (8.06 + 3.48 * i);
      windowBay(p, x, 8.4, true);
      windowBay(p, s * (8.34 + 2.98 * i), 7.5);
      cyl(p, lamp, x, 5.26, 8.04, 0.11, 0.06, 0.11, 10);
    }
    const side = group(p, 0, 0, 0);
    side.rotation.y = (s * Math.PI) / 2;
    box(side, surround, s * 5, 8.12, 16.99, 6.8, 5.45, 0.07);
    for (const z of [-5.7, -2, 1.7, 5.4]) windowBay(side, -z * s, 15.5);
    for (const z of [0.25, 3.61, 6.85]) windowBay(side, -z * s, 17, true);
    windowBay(side, 5.42 * s, 17, false, 8.15);
  }
  const back = group(p);
  back.rotation.y = Math.PI;
  for (let i = -4; i <= 4; i++) {
    windowBay(back, 3.67 * i, 8.4, true);
    windowBay(back, 3.44 * i, 7.5);
  }
  roof(p, 11.09, 0, 37.42, 19.54, 1.56);
  // Dark recessed loggia behind the stone balcony and four square piers.
  box(p, surround, 0, 2.86, 8.46, 12.44, 5.68, 2.06);
  box(p, frame, 0, 8.33, 8.48, 12.4, 5.41, 0.23);
  for (let j = -4; j <= 4; j++)
    box(p, glass, j * 1.23, 8.57, 8.61, 1.14, 4.71, 0.07);
  box(p, surround, 0, 6.27, 9.23, 12.48, 1.62, 1.89);
  box(p, bronze, 0, 7.12, 9.32, 12.57, 0.09, 1.86);
  for (const s of [-1, 1]) {
    for (const x of [2.83, 6.05]) {
      box(p, frame, x * s, 6.03, 10.28, 0.79, 11.13, 0.8);
      box(p, panels, x * s, 6.03, 10.7, 0.58, 11.05, 0.08);
      box(p, stone, x * s, 0.72, 10.28, 0.95, 0.44, 0.98);
      box(p, rim, x * s, x > 4 ? 5.89 : 7.98, 10.28, 0.82, 0.11, 0.92);
    }
    windowBay(p, 4.42 * s, 9.51);
    box(p, bronze, 4.42 * s, 4.59, 9.64, 0.17, 0.32, 0.2);
    oval(p, lamp, 4.42 * s, 4.81, 9.66, 0.102, 0.125, 0.11);
  }
  box(p, frame, 0, 2.48, 9.53, 2.87, 4.1, 0.28);
  for (const s of [-1, 1]) {
    box(p, bronze, s * 0.62, 2.39, 9.72, 1.206, 3.83, 0.17);
    for (let j = 0; j < 4; j++) {
      box(p, oak, s * 0.62, 1.02 + j * 0.913, 9.83, 0.93, 0.78, 0.09);
      box(p, bronze, s * 0.62, 1.02 + j * 0.913, 9.887, 0.69, 0.58, 0.044);
    }
    box(p, gold, s * 0.14, 2.37, 9.947, 0.06, 0.56, 0.08);
  }
  for (let j = 0; j < 3; j++)
    box(
      p,
      rim,
      0,
      0.09 * (3 - j),
      10.51 + j * 0.41,
      13.38 + j * 0.72,
      0.18 * (3 - j),
      2.72,
    );
  roof(p, 11.91, 8.22, 16.15, 8.26, 0.89);
}

function villaEntrance(g) {
  arch(g, 0, 4.8, 5.55, 5.45, 12.18, 1.86);
  box(g, mat(0x929fa6), 0, 13.28, 0, 11.32, 2.25, 2.07);
  box(g, stone, 0, 14.48, 0, 11.8, 0.21, 2.45);
  box(g, rim, 0, 12.17, 0, 11.45, 0.16, 2.24);
  inscription(g, "Villa Somalia", 9.65, 0.99, 13.13, 1.126);
  // Shield, white star and gold branches on the crown of the portal.
  const shield = new T.Shape();
  shield.moveTo(-0.58, 0.56);
  shield.lineTo(0.58, 0.56);
  shield.quadraticCurveTo(0.62, -0.42, 0, -0.75);
  shield.quadraticCurveTo(-0.62, -0.42, -0.58, 0.56);
  mesh(
    g,
    new T.ExtrudeGeometry(shield, {
      depth: 0.12,
      bevelThickness: 0.06,
      bevelSize: 0.046,
    }),
    blue,
    0,
    14.73,
    1.22,
  );
  star(g, 0, 14.73, 1.434, 0.42, stone);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const a = j * 0.31;
      oval(
        g,
        gold,
        s * (0.36 + 0.6 * Math.sin(a)),
        13.97 + j * 0.224,
        1.32,
        0.105,
        0.248,
        0.091,
      ).rotation.z = s * (a - 1.1);
    }
    for (let j = 0; j < 9; j++)
      for (let k = 0; k < 1 + Math.floor(j * 0.58); k++) {
        box(
          g,
          glass,
          s * (0.65 + j * 0.49),
          11.62 - k * 0.498 - (j % 2) * 0.19,
          0.932,
          0.173,
          0.252,
          0.037,
        );
      }
    const x = s * 7.56;
    arch(g, x, 1.17, 2.01, 3.43, 11.6, 1.64);
    box(g, stone, x, 11.68, 0, 4.33, 0.18, 2.12);
    box(g, rim, x, 5.54, 0, 4.15, 0.18, 1.98);
    box(g, blue, x, 7.32, 0.839, 2.32, 2.52, 0.07);
    cyl(g, blue, x, 8.56, 0.842, 1.16, 0.07).rotation.x = Math.PI / 2;
    mesh(
      g,
      new T.TorusGeometry(1.19, 0.105, 8, 32, Math.PI),
      lamp,
      x,
      8.56,
      0.92,
    );
    for (const dx of [-1.19, 1.19])
      box(g, lamp, x + dx, 7.32, 0.92, 0.19, 2.52, 0.11);
    for (const [dx, y] of [
      [5.33, 8.21],
      [9.05, 10.89],
      [1.57, 14.25],
      [4.68, 14.25],
    ]) {
      oval(g, lamp, s * dx, y, 1.139, 0.09, 0.12, 0.13);
    }
    for (const y of [0.33, 5.44])
      box(g, plaster, s * 5.53, y, 0, 1.61, 0.33, 2.18);
  }
  oval(g, lamp, 0, 10.77, 1.02, 0.12, 0.148, 0.11);
}

function shrub(p, x, z, h, flowers = false) {
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4,
      r = 0.45 * h;
    const dx = x + Math.sin(a) * r,
      dz = z + Math.cos(a) * r;
    mesh(
      p,
      new T.IcosahedronGeometry(h * (0.38 + 0.08 * Math.cos(a)), 1),
      foliage[j % 3],
      dx,
      0.38 * h,
      dz,
    );
    if (flowers)
      mesh(
        p,
        new T.IcosahedronGeometry(h * 0.125),
        j % 2 ? leaves : stone,
        dx,
        0.72 * h,
        dz,
      );
  }
}

function grounds(p) {
  const lawn = mat(0x86af45),
    path = mat(0xd8b59b),
    drive = mat(0x565e65);
  const gate = villaGateZ - residenceZ,
    end = streetZ - residenceZ - 5.5;
  box(p, lawn, 0, -0.043, 15, 59, 0.144, 68);
  box(p, drive, 0, 0.018, 18, 54, 0.07, 13);
  box(p, drive, 0, 0.024, (24.5 + end) / 2, 9.6, 0.07, end - 24.5);
  for (const s of [-1, 1]) {
    box(p, path, s * 21, 0.03, -1.74, 2, 0.046, 26.4);
    box(p, path, s * 16.1, 0.027, 34, 22.6, 0.052, 1.75);
    box(p, stone, s * 4.89, 0.058, (24.5 + end) / 2, 0.18, 0.11, end - 24.5);
    box(p, stone, s * 19.52, 1.43, gate, 20, 2.9, 0.42);
    box(p, stone, 29.5 * s, 1.43, 15, 0.4, 2.9, 68);
    for (let j = 0; j < 5; j++) {
      const x = s * (11.5 + j * 4);
      box(p, blue, x, 1.48, gate + 0.225, 1.18, 1.45, 0.06);
      box(p, plaster, x + 1.97 * s, 1.57, gate, 0.37, 3.2, 0.7);
      box(p, stone, x + 1.97 * s, 3.2, gate, 0.54, 0.15, 0.82);
    }
    for (const x of [8.18, 9.49, 11.86, 13.22, 15.21])
      shrub(p, x * s, 9.92, 1.31 + 0.4 * Math.cos(x), true);
    for (const z of [28, 39, 45]) {
      for (const x of [12.3, 22.4]) {
        const h = 3.3 + 0.45 * Math.cos(z + x);
        cyl(p, bronze, x * s, h / 2, z, 0.083, h, 0.21, 8);
        const crown = group(p, x * s, h - 1.14, z);
        shrub(crown, 0, 0, 2.45);
      }
    }
    for (const z of [27, 36, 46]) {
      const x = 9.85 * s;
      box(p, frame, x, 1.92, z, 0.11, 3.86, 0.11);
      box(p, frame, x - s * 0.35, 3.88, z, 0.9, 0.12, 0.21);
      box(p, lamp, x - s * 0.5, 3.8, z, 0.51, 0.055, 0.16);
    }
    for (let j = 0; j < 11; j++)
      shrub(p, s * (10.62 + j * 1.66), gate + 1.76, 1.08, true);
  }
  box(p, stone, 0, 1.43, -19, 59, 2.9, 0.4);
}

export function presidency(scene, register) {
  const residence = group(scene, 0, 0, residenceZ);
  residenceExterior(residence);
  batch(residence);
  flagstaff(residence, 0, 12.71, 8.15, 5.31, 1.74);
  const garden = group(scene, 0, 0, residenceZ);
  grounds(garden);
  batch(garden);
  for (let i = 0; i < 5; i++)
    flagstaff(garden, -26.4 + 2.52 * i, 0, 11.31, 7.61, 1.05);
  const villaGate = group(scene, 0, 0, villaGateZ);
  villaEntrance(villaGate);
  register(villaGate);
  const flood = new T.PointLight(0xffba5f, 0, 22);
  scene.add(flood);
  return {
    residence,
    villaGate,
    illuminate(night, atGate) {
      lamp.emissiveIntensity = night ? 2.8 : 0.23;
      flood.position.set(
        0,
        atGate ? 11 : 7,
        atGate ? villaGateZ + 5 : residenceZ + 15,
      );
      flood.intensity = night ? 115 : 0;
    },
  };
}
