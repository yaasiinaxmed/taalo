import * as T from "three";
import {
  V,
  mesh,
  mat,
  texture,
  group,
  box,
  oval,
  rod,
  cyl,
  plaque,
  batch,
} from "./geometry";
import { sculpt } from "./portrait";

// Stagger the joints in alternate courses and keep the same stone size on every wall.
function limestone() {
  const map = texture(1024, 1024, (c) => {
    c.fillStyle = "#696864";
    c.fillRect(0, 0, 1024, 1024);
    for (let row = 0; row < 16; row++)
      for (let j = -1; j < 8; j++) {
        const x = 128 * j + (row % 2) * 64,
          y = 64 * row;
        const tone = 237 + Math.floor(8 * Math.sin(row * 27 + j * 17));
        c.fillStyle = "rgb(" + [tone - 4, tone, tone + 5] + ")";
        c.fillRect(x + 2, y + 2, 124, 60);
        c.fillStyle = "#fff9";
        c.fillRect(x + 2, y + 2, 124, 2);
        c.fillStyle = "#756e6633";
        c.fillRect(x + 2, y + 60, 124, 2);
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.005,
    roughness: 0.9,
  });
}
function fortress(p, front) {
  const stone = limestone(),
    slit = mat(0x191c20),
    trim = mat(0xbcb9b2),
    cap = mat(0x48534a);
  function wall(x, w, h, z, d) {
    const geo = new T.BoxGeometry(w, h, d),
      { position, normal, uv } = geo.attributes;
    for (let n = 0; n < position.count; n++) {
      const u =
        Math.abs(normal.getX(n)) > 0.5
          ? position.getZ(n)
          : position.getX(n) + x;
      const v =
        Math.abs(normal.getY(n)) > 0.5
          ? position.getZ(n)
          : position.getY(n) + h / 2;
      uv.setXY(n, u / 2.56, v / 2.56);
    }
    mesh(p, geo, stone, x, h / 2, z - d / 2);
  }
  function slot(x, y, z, h, w = 0.065) {
    box(p, trim, x, y, z + 0.005, w + 0.038, h + 0.02, 0.028);
    box(p, slit, x, y, z + 0.021, w, h, 0.009);
  }
  wall(0, 2.42, 6.4, 1.49, 2.98);
  box(p, cap, 0, 6.437, 0, 2.45, 0.074, 3);
  wall(0, 5.12, 4.8, 1.06, 2.58);
  for (const s of [-1, 1]) {
    slot(s * 0.328, 5.6, 1.49, 0.46);
    slot(s * 0.373, 3.39, 1.49, 1.046);
    for (let j = 0; j < 3; j++) {
      slot(s * (1.62 + 0.23 * j), 3.03, 1.06, 0.73);
      slot(s * (1.56 + 0.23 * j), 4.48, 1.06, 0.133, 0.057);
    }
    for (const z of [-0.35, 0.35])
      box(p, slit, s * 1.216, 5.6, z, 0.018, 0.46, 0.064);
    wall(s * 3.64, 1.06, 3.04, 0.51, 2.02);
    wall(s * 3.19, 0.94, 2.88, 0.36, 1.93);
    // Round, horizontally banded towers between the wings and the keep.
    const tower = group(p, s * 2.925, 0, 0.41);
    for (let k = 0; k < 20; k++)
      cyl(tower, trim, 0, k * 0.16 + 0.08, 0, 0.466, 0.16);
    const shell = mat(0xdeddd9);
    for (let k = 0; k < 20; k++)
      cyl(tower, shell, 0, k * 0.16 + 0.08, 0, 0.48, 0.151);
    oval(tower, shell, 0, 3.2, 0, 0.48, 0.25, 0.48);
    for (let k = 0; k < 5; k++) {
      const w = 2.12 - k * 0.37;
      wall(
        s * (4.14 + w / 2),
        w,
        1.12 + k * 0.29,
        1.01 - k * 0.005,
        2.45 - k * 0.01,
      );
    }
    box(p, trim, s * 1.84, 1.56, 1.082, 0.71, 0.91, 0.052);
    box(
      p,
      mat(s === 1 ? 0xd8d7d4 : 0x807d75),
      s * 1.84,
      1.56,
      1.114,
      0.63,
      0.83,
      0.018,
    );
  }
  box(p, slit, 0, 1.77, 1.522, 1.64, 1.014, 0.068);
  // Use the relief visible in the full facade photograph, in its original location.
  const panel = new T.PlaneGeometry(1.533, 0.905);
  const uv = panel.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      (245 + uv.getX(i) * 59) / 552,
      1 - (251 - uv.getY(i) * 35) / 362,
    );
  mesh(p, panel, new T.MeshStandardMaterial({ map: front }), 0, 1.77, 1.559);
  box(p, mat(0xece6dd), 0, 0.865, 1.57, 0.99, 0.746, 0.14);
  plaque(p, 1, 0.88, 1.65, 0.82);
  for (let j = 0; j < 6; j++) {
    const h = 0.102 * (6 - j);
    box(p, trim, 0, h / 2, 1.73 + 0.206 * j, 1.24 + j * 0.086, h, 0.212);
  }
  for (const s of [-1, 1]) {
    const rail = box(p, stone, s * 0.798, 0.428, 2.235, 0.122, 0.209, 1.56);
    rail.rotation.x = 0.441;
    rail.rotation.y = s * 0.16;
  }
}

function forecourt(p) {
  const paving = [
    0xc5b5a2, 0xb56c5a, 0x8b9095, 0xd7bf9b, 0xb56c5a, 0xc5b5a2,
  ].map((c) => mat(c));
  for (let i = 0; i < 6; i++)
    box(p, paving[i], (i - 2.5) * 0.32, 0.023, 4.42, 0.317, 0.027, 3.19);
  const edge = mat(0xeee4da);
  for (const s of [-1, 1]) {
    box(p, edge, s * 1.025, 0.045, 4.42, 0.13, 0.085, 3.19);
    cyl(p, paving[1], s * 2.69, 0.044, 4.2, 1.34, 0.085);
    cyl(p, edge, s * 2.69, 0.089, 4.2, 1.26, 0.016);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      oval(
        p,
        paving[1],
        s * 2.69 + Math.sin(a) * 0.57,
        0.097,
        4.2 + Math.cos(a) * 0.57,
        0.135,
        0.01,
        0.46,
      ).rotation.y = a;
    }
    cyl(p, paving[2], s * 2.69, 0.45, 4.2, 0.022, 0.76);
    cyl(p, edge, s * 2.69, 0.86, 4.2, 0.087, 0.125);
  }
}
function equestrian(parent, sample) {
  // Map photo coordinates to metres on the summit. The near and far legs
  // have distinct depth profiles so the silhouette holds up during an orbit.
  const scale = 0.00862;
  const g = group(parent, -145 * scale, 6.472 + 265 * scale, 0);
  g.scale.setScalar(scale);
  const cast = sculpt(g, sample, 0x445246, 0.31);
  const patina = mat(0x455146, 0.36, 0.37),
    dark = mat(0x202c26, 0.38, 0.44);
  const curve = (points, r, m = dark) =>
    mesh(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map(([x, y, z]) => V(x, -y, z))),
        24,
        r,
        8,
        false,
      ),
      m,
    );
  // Belly, hindquarters, chest, neck and muzzle.
  cast([
    [124, 101, 125, 12],
    [136, 91, 143, 24],
    [149, 85, 177, 31],
    [160, 84, 201, 35],
    [176, 89, 218, 36],
    [189, 105, 221, 32],
    [199, 122, 215, 22],
    [206, 151, 206, 12],
    [207, 172, 190, 6],
  ]);
  cast([
    [71, 92, 106, 7],
    [82, 91, 115, 12],
    [102, 92, 124, 15],
    [119, 88, 131, 19],
    [139, 87, 147, 25],
    [153, 83, 143, 30],
    [170, 85, 135, 29],
    [184, 98, 123, 17],
  ]);
  cast([
    [59, 86, 98, 5, 2],
    [65, 78, 106, 11, 2],
    [72, 72, 108, 15, 3],
    [80, 61, 108, 16, 4],
    [87, 58, 103, 14, 5],
    [94, 64, 86, 10, 6],
    [97, 66, 74, 5, 6],
  ]);
  for (const s of [-1, 1]) {
    rod(
      g,
      patina,
      [92 + 5 * s, -68, s * 8],
      [90 + 6 * s, -51, s * 12],
      4.9,
      0.42,
    );
    oval(g, dark, 84, -73, 15 * s, 2.9, 2.3, 1.8);
    oval(g, dark, 64, -86, 10 * s, 3, 2.4, 1.2);
    curve(
      [
        [66, 80, 10 * s],
        [72, 93, 12 * s],
        [86, 86, 16 * s],
        [104, 75, 12 * s],
        [101, 64, 8 * s],
      ],
      1.3,
    );
    curve(
      [
        [66, 93, 11 * s],
        [75, 105, 19 * s],
        [106, 116, 24 * s],
        [143, 115, 21 * s],
      ],
      1.21,
    );
    curve(
      [
        [86, 113, 9 * s],
        [102, 128, 20 * s],
        [131, 135, 23 * s],
        [143, 145, 26 * s],
      ],
      1.65,
    );
  }
  for (let i = 0; i < 10; i++) {
    const x = 102 + i * 2.6,
      y = 66 + i * 5.7;
    curve(
      [
        [x - 5, y, 0],
        [x + 5, y + 3, 1],
        [x + 9, y + 10, 3],
      ],
      2.6,
      patina,
    );
  }
  // Planted foreleg, lifted knee and bent hind legs.
  cast(
    [
      [156, 93, 114, 12, -16],
      [181, 92, 110, 10, -18],
      [212, 103, 114, 7, -19],
      [238, 109, 115, 4, -20],
      [257, 108, 116, 4, -20],
      [265, 104, 116, 5, -20],
    ],
    undefined,
    36,
  );
  cast(
    [
      [158, 102, 130, 14, 18],
      [172, 112, 133, 13, 21],
      [179, 98, 123, 10, 24],
      [185, 90, 107, 8, 25],
      [192, 92, 102, 6, 25],
      [208, 100, 110, 6, 25],
      [219, 109, 117, 5, 24],
      [225, 114, 125, 5, 23],
      [228, 119, 125, 3, 22],
    ],
    undefined,
    40,
  );
  for (const s of [-1, 1]) {
    const k = s < 0 ? 12 : 0;
    cast(
      [
        [164, 174, 203, 15, 14 * s],
        [178, 168, 214, 19, 16 * s],
        [200, 170 + k, 212, 17, 19 * s],
        [215, 181 + k, 205 + k, 12, 19 * s],
        [236, 197 + k, 209 + k, 8, 20 * s],
        [248, 199 + k, 205 + k, 5, 20 * s],
        [258, 195 + k, 202 + k, 5, 20 * s],
        [265, 190 + k, 204 + k, 6, 20 * s],
      ],
      undefined,
      40,
    );
  }
  for (let j = 0; j < 10; j++) {
    const z = j * 1.7 - 8;
    curve(
      [
        [202, 171, z],
        [221, 183, z],
        [229 + j * 0.74, 213, z],
        [239 + j * 0.9, 235, z],
        [252 + j, 248 + 5 * Math.sin(j), z],
      ],
      2.14,
      j % 3 ? patina : dark,
    );
  }
  // Rider, turban, cloak, saddle, stirrups and reins.
  cast([
    [59, 162, 168, 4],
    [62, 157, 172, 8],
    [68, 155, 174, 10],
    [73, 152, 173, 10],
    [81, 154, 169, 8],
    [86, 155, 166, 6],
    [91, 154, 170, 7],
  ]);
  cast(
    [
      [83, 156, 169, 8],
      [89, 143, 178, 15],
      [101, 143, 181, 18],
      [115, 143, 179, 16],
      [130, 142, 180, 18],
      [146, 134, 184, 21],
      [159, 133, 189, 23],
      [169, 148, 191, 16],
    ],
    (x, y, a) => 0.87 * Math.sin(10 * a + y * 0.21),
  );
  for (let j = 0; j < 3; j++)
    oval(g, patina, 165, -63 - j * 1.58, 0, 9.6 - j, 3.15, 9 - j).rotation.z =
      0.13;
  for (const s of [-1, 1]) {
    cast(
      [
        [126, 144, 168, 12, s * 13],
        [139, 137, 174, 15, s * 21],
        [151, 137, 181, 13, s * 29],
        [169, 148, 185, 10, s * 34],
        [182, 158, 186, 8, s * 36],
        [191, 173, 184, 5, s * 36],
      ],
      (x, y, a) => 1.13 * Math.sin(9 * a - y * 0.18),
      44,
    );
    curve(
      [
        [146, 149, 31 * s],
        [143, 174, 34 * s],
        [152, 185, 36 * s],
        [168, 183, 35 * s],
        [167, 149, 30 * s],
      ],
      1.48,
    );
    oval(g, dark, 155, -180, s * 36, 12, 4, 6);
  }
  cast(
    [
      [88, 159, 173, 6, 10],
      [97, 161, 180, 8, 15],
      [105, 153, 178, 8, 17],
      [112, 139, 168, 7, 18],
      [118, 138, 150, 5, 19],
    ],
    undefined,
    36,
  );
  oval(g, patina, 140, -114, 21, 5, 5, 5);
  curve(
    [
      [160, 94, -12],
      [139, 99, -18],
      [116, 85, -18],
    ],
    5.2,
    patina,
  );
  rod(g, dark, [172, -121, -14], [191, -86, -14], 2, 1.58);
  // Long blade behind the horse's head, pointing left.
  rod(g, patina, [121, -90, -18], [24, -57, -17], 3.62, 2.2);
  rod(g, patina, [24, -57, -17], [17, -52, -17], 2.2, 0.12);
  rod(g, dark, [110, -94, -17], [116, -78, -17], 1.5);
}
export function sayidka(p, photo, front) {
  fortress(p, front);
  forecourt(p);
  equestrian(p, photo);
  batch(p);
}
