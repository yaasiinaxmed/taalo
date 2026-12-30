import * as T from "three";
import {
  V,
  group,
  box,
  cyl,
  mesh,
  mat,
  oval,
  batch,
  texture,
  plaque,
} from "./geometry";
import { mineral } from "./landmarks";
import { sculpt, faceRelief } from "./portrait";

const summit = 10.25;
const figureScale = 0.00317;
export const figureCenter = summit + 235 * figureScale;
export const dhagaxtuurHeight = summit + 472 * figureScale;
const bronze = mat(0x262930, 0.37, 0.41);
const pale = mat(0xf1ede2);
const blue = mat(0x1f9cce);

// The wrap gathers on one hip and opens into an asymmetric, windblown hem.
function wrap(g) {
  const points = [],
    faces = [],
    rows = 86,
    sides = 124;
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j < sides; j++) {
      const t = i / rows,
        a = (j * Math.PI * 2) / sides,
        s = Math.sin(a),
        c = Math.cos(a);
      const waist = 255 - 10 * s;
      const hem = 390 + 27 * s + 4 * Math.sin(4 * a) + 2 * Math.sin(9 * a);
      const y = waist + (hem - waist) * t;
      const gathered = Math.sin(t * 36 - 4 * s + 1.4 * c + 3 * t * s);
      const flutes =
        2.3 * Math.cos(11 * a + t * 3) + 1.5 * Math.sin(19 * a - t * 5);
      const fold =
        (1 - t) ** 2 * 2.2 * gathered +
        flutes * (0.25 + 0.75 * t) +
        1.38 * Math.sin(15 * t - 3 * s + 2.8 * t * c);
      const w = 33 + 40 * t + 8 * t ** 8 + 5 * Math.sin(5 * t) + fold;
      const d = 30 + 17 * t + 6 * Math.sin(Math.PI * t) + fold;
      points.push(301 + 8 * t + 4 * t ** 7 + s * w, -y, c * d + 5 * t);
      const k = i * sides + j,
        l = i * sides + ((j + 1) % sides);
      if (i < rows) faces.push(k, k + sides, l, l, k + sides, l + sides);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  const cloth = mat(0xf2f6f7, 0.035, 0.61);
  cloth.side = T.DoubleSide;
  mesh(g, geo, cloth);
  const sash = new T.CatmullRomCurve3(
    Array.from({ length: 36 }, (_, i) => {
      const a = (i * Math.PI) / 18;
      return V(
        301 + 34 * Math.sin(a),
        -257 + 10 * Math.sin(a),
        28 * Math.cos(a),
      );
    }),
    true,
  );
  mesh(g, new T.TubeGeometry(sash, 72, 3.5, 10, true), cloth);
}
function figure(p, photo) {
  const g = group(p, -302 * figureScale, summit + 540 * figureScale, 0);
  g.scale.setScalar(figureScale);
  // Keep the cool highlights of the bronze without sampling the surrounding sky.
  const cast = sculpt(
    g,
    (x, y) => {
      const [r, g, b] = photo(x, y);
      if (g > 122 || b > 157 || g > r + 42) return [45, 49, 58];
      return [r + 9, g + 7, Math.min(b + 2, r * 1.31 + 20)];
    },
    0x30333b,
    0.26,
  );
  // Feet, bent knees and offset calves.
  cast([
    [309, 263, 299, 21, 4],
    [348, 254, 289, 19, 6],
    [377, 247, 284, 19, 9],
    [395, 245, 278, 18, 11],
    [417, 245, 274, 16, 9],
    [446, 247, 280, 18, 6],
    [472, 248, 275, 15, 5],
    [507, 248, 269, 12, 5],
    [521, 236, 271, 15, 10],
    [532, 212, 272, 18, 18],
    [539, 216, 269, 15, 18],
  ]);
  cast([
    [327, 305, 342, 20, -6],
    [367, 319, 356, 20, -7],
    [399, 333, 362, 17, -8],
    [420, 345, 373, 16, -9],
    [446, 358, 389, 18, -9],
    [472, 366, 389, 14, -7],
    [504, 369, 387, 11, -5],
    [518, 362, 388, 14, 0],
    [533, 350, 392, 19, 11],
    [540, 351, 392, 16, 12],
  ]);
  for (let i = 0; i < 5; i++) {
    oval(
      g,
      bronze,
      352 + 8 * i,
      -535,
      28 - i * 1.4,
      5.2 - i * 0.35,
      5,
      9 - i * 0.6,
    );
    oval(g, bronze, 216 + 2 * i, -534, 29 - 6 * i, 8, 4.8, 4);
  }
  // Opposite arm lies behind the turned body.
  cast(
    [
      [157, 286, 307, 15, -11],
      [181, 275, 294, 13, -18],
      [215, 268, 287, 10, -22],
      [248, 265, 282, 10, -21],
      [273, 258, 276, 9, -19],
      [304, 251, 269, 10, -14],
    ],
    undefined,
    38,
  );
  cast(
    [
      [134, 282, 304, 12],
      [142, 281, 314, 18],
      [153, 278, 324, 22],
      [170, 271, 332, 30],
      [193, 260, 335, 33],
      [206, 258, 334, 32],
      [222, 270, 332, 29],
      [240, 271, 329, 27],
      [251, 273, 329, 26],
      [268, 278, 325, 25],
      [288, 277, 333, 27],
    ],
    (x, y, a, c) => {
      const muscle = Math.exp(-(((y - 194) / 19) ** 2 + ((x - 283) / 17) ** 2));
      return 4 * muscle * c + 1.4 * Math.sin(3 * a + 0.052 * y);
    },
  );
  cast([
    [115, 270, 296, 14],
    [132, 273, 301, 15],
    [150, 277, 304, 15],
    [164, 278, 307, 15],
  ]);
  // Head is turned back towards the viewer.
  cast(
    [
      [69, 277, 286, 7, 1],
      [73, 267, 298, 18],
      [82, 260, 304, 22],
      [96, 258, 306, 24],
      [107, 261, 304, 23, 1],
      [120, 265, 298, 19, 4],
      [131, 272, 292, 13, 8],
      [135, 275, 285, 7, 10],
    ],
    (x, y, a, c) => 1.69 * faceRelief((x - 278) / 1.58, (y - 101) / 1.58, a, c),
  );
  const hair = mat(0x19202a, 0.25, 0.62);
  oval(g, hair, 282, -88, -6, 25.5, 19.8, 23);
  oval(g, bronze, 302, -107, 4, 4, 8, 5);
  for (const s of [-1, 1])
    oval(g, hair, 278 + s * 8, -101, 23.3, 4.4, 1.34, 2.5);
  oval(g, bronze, 278, -116, 25, 7, 1.75, 1.9);
  // Near shoulder, elbow, lowered hand and curled fingers.
  cast([
    [148, 303, 315, 7, 13],
    [154, 294, 322, 15, 18],
    [168, 286, 325, 19, 20],
    [187, 279, 316, 17, 26],
    [205, 274, 302, 14, 29],
    [218, 263, 290, 14, 31],
    [232, 248, 282, 13, 33],
    [241, 231, 269, 11, 35],
    [248, 221, 251, 9, 36],
    [256, 216, 241, 10, 36],
    [263, 219, 224, 4, 36],
  ]);
  for (let i = 0; i < 4; i++)
    oval(g, bronze, 220 + 5 * i, -253 + i * 1.2, 41, 4, 8 - i * 0.5, 5);
  wrap(g);
}

function monumentBase(p) {
  const block = mineral("#e2ded6", 0.085),
    inset = mineral("#bdb9ae", 0.09);
  const column = mineral("#deddd9", 0.063, (c, w, h) => {
    c.strokeStyle = "#716f7052";
    c.lineWidth = 1.6;
    for (let j = 0; j <= 6; j++) c.strokeRect(0, (j * h) / 6, w, h / 6);
    for (let j = 0; j < 4; j++) c.strokeRect((j * w) / 4, 0, w / 4, h);
  });
  // Stairs and sloping side parapets.
  box(p, block, 0, 0.49, -0.22, 4.88, 0.98, 2.86);
  for (let i = 0; i < 10; i++) {
    const h = 0.098 * (10 - i);
    box(p, block, 0, h / 2, 1.34 + 0.242 * i, 3.38, h, 0.249);
    box(p, pale, 0, h - 0.013, 1.34 + 0.242 * i, 3.415, 0.026, 0.268);
  }
  for (const s of [-1, 1]) {
    const wall = group(p, s * 1.785, 0, 1.17);
    const outline = new T.Shape();
    outline.moveTo(0, 0);
    outline.lineTo(0, 1.31);
    outline.lineTo(-2.51, 0.32);
    outline.lineTo(-2.51, 0);
    outline.closePath();
    mesh(
      wall,
      new T.ExtrudeGeometry(outline, { depth: 0.186, bevelEnabled: false }),
      block,
      -0.093,
    ).rotation.y = Math.PI / 2;
  }
  function bay(x, width, top, front, divide) {
    const h = top - 0.98;
    box(p, inset, x, 0.98 + h / 2, -0.15, width, h, front * 2 - 0.3);
    for (const s of [-1, 1]) {
      box(
        p,
        block,
        x + s * (width / 2 - 0.096),
        0.98 + h / 2,
        0,
        0.192,
        h,
        2 * front,
      );
    }
    box(p, block, x, 0.98 + h / 2, -front + 0.062, width - 0.385, h, 0.12);
    for (const y of [top - 0.091, divide])
      box(p, block, x, y, 0, width, 0.18, front * 2 + 0.01);
  }
  bay(0, 1.53, 4.03, 1.14, 3.25);
  for (const s of [-1, 1]) {
    bay(1.202 * s, 0.872, 3.58, 0.937, 2.66);
    box(p, block, 1.895 * s, 1.98, 0, 0.527, 2.02, 1.42);
  }
  plaque(p, 3, 3.625, 1.16, 1.073);
  // The shaft narrows slightly above the midpoint, as in the plaza views.
  for (let i = 0; i < 4; i++) {
    const w = i < 2 ? 0.787 : 0.708;
    box(p, column, 0, 4.03 + (i + 0.5) * 1.512, 0, w, 1.511, w);
  }
  box(p, block, 0, 10.108, 0, 0.725, 0.065, 0.71);
  box(p, bronze, 0, 10.195, 0, 0.678, 0.11, 0.464);
}

function ceremony(p) {
  const carpet = mat(0xb60d25),
    gold = mat(0xbc903c, 0.42, 0.38);
  box(p, carpet, 0, 0.042, 6.162, 1.59, 0.04, 4.832);
  for (let i = 0; i < 10; i++) {
    const h = 0.098 * (10 - i);
    box(p, carpet, 0, h - 0.04, 1.353 + 0.242 * i, 1.59, 0.107, 0.25);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const x = s * 1.003,
        z = 3.82 + i * 0.928;
      cyl(p, gold, x, 0.29, z, 0.024, 0.58);
      cyl(p, gold, x, 0.055, z, 0.109, 0.065);
      oval(p, gold, x, 0.595, z, 0.052, 0.052, 0.052);
      if (i < 5)
        mesh(
          p,
          new T.TubeGeometry(
            new T.CatmullRomCurve3([
              V(x, 0.55, z),
              V(x, 0.455, z + 0.464),
              V(x, 0.55, z + 0.928),
            ]),
            10,
            0.016,
            6,
          ),
          carpet,
        );
    }
}

function motto(p) {
  const map = texture(1536, 190, (c, w, h) => {
    c.fillStyle = "#f7f5ed";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#124b94";
    c.fillRect(0, 0, w, 15);
    c.font = "italic bold 94px Georgia";
    c.textAlign = "center";
    c.fillText("Soomaaliya Soomaali Baa Leh", w / 2, 142, w - 80);
  });
  box(p, pale, 0, 0.44, 5.39, 6.75, 0.88, 0.22);
  mesh(
    p,
    new T.PlaneGeometry(6.74, 0.86),
    new T.MeshStandardMaterial({ map }),
    0,
    0.44,
    5.51,
  );
}
export function dhagaxtuur(p, photo) {
  monumentBase(p);
  const statue = group(p);
  statue.rotation.y = -0.243;
  figure(statue, photo);
  const glow = texture(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "#ffffffdc");
    gradient.addColorStop(0.29, "#ffffff68");
    gradient.addColorStop(1, "#ffffff00");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 128, 128);
  });
  const bulbs = [0x3297ff, 0x34f483, 0xff5353, 0xfff6cb].map(
    (c) =>
      new T.MeshStandardMaterial({
        color: 0xfffdf2,
        emissive: c,
        emissiveIntensity: 0,
      }),
  );
  const pools = bulbs.map(
    (b) =>
      new T.MeshBasicMaterial({
        map: glow,
        color: b.emissive,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0,
      }),
  );
  for (const s of [-1, 1]) {
    box(p, blue, s * 2.31, 0.065, 5.04, 0.123, 0.13, 6.4);
    for (let i = 0; i < 5; i++) {
      const x = s * 2.57,
        z = 2.35 + 1.36 * i;
      cyl(p, pale, x, 0.149, z, 0.031, 0.29);
      mesh(
        p,
        new T.PlaneGeometry(1.95, 1.95),
        pools[i % 4],
        x,
        0.049,
        z,
      ).rotation.x = -Math.PI / 2;
      oval(p, bulbs[i % 4], x, 0.32, z, 0.079, 0.104, 0.079);
    }
  }
  batch(p);
  for (const o of p.children)
    if (pools.includes(o.material)) o.castShadow = false;
  const carpet = group(p),
    wall = group(p);
  ceremony(carpet);
  batch(carpet);
  motto(wall);
  batch(wall);
  carpet.visible = wall.visible = false;
  p.userData.setExhibit = (mode, night) => {
    carpet.visible = mode === "carpet" || mode === "ceremony";
    wall.visible = mode === "wall";
    pools.forEach((m) => (m.opacity = night ? 0.95 : 0));
    bulbs.forEach((m) => (m.emissiveIntensity = night ? 3 : 0));
  };
}
