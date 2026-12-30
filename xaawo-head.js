import * as T from "three";
import { V, group, mesh, oval, mat } from "./geometry";

const { sin, cos, exp, PI } = Math;
const smooth = T.MathUtils.smoothstep;
const gaussian = (x, y, w, h) => exp(-((x / w) ** 2 + (y / h) ** 2));

// In portrait coordinates the sitter is turned slightly, so the centre of the
// nose and mouth lies left of the centre of the skull.
function relief(x, y) {
  const u = x - 228,
    eye = x < 231 ? x - 186 : x - 284;
  const brow = y - 201 + 0.16 * eye * Math.sign(u);
  const lids = y - 225 + 0.036 * eye;
  const mouth = y - 319 - 0.0011 * u * u;
  const tip = gaussian(u, y - 267, 17, 15);
  return (
    12 * gaussian(eye, brow, 30, 9) -
    14 * gaussian(eye, lids, 32, 19) +
    10 * gaussian(eye, lids, 18, 9) +
    3.5 * gaussian(eye, lids + 9, 24, 3) +
    2.8 * gaussian(eye, lids - 8, 21, 3) +
    20 * gaussian(u, y - 242, 14, 37) +
    24 * tip +
    13 * gaussian(Math.abs(u) - 18, y - 274, 10, 8) -
    5 * gaussian(Math.abs(u) - 14, y - 281, 5, 3) +
    9 * gaussian(Math.abs(u) - 59, y - 257, 28, 23) -
    6 * gaussian(Math.abs(u) - 72, y - 302, 25, 24) +
    7 * gaussian(u, y - 313, 43, 28) +
    8 * gaussian(Math.abs(u) - 9, mouth + 8, 15, 6) -
    3 * gaussian(u, mouth + 1, 32, 2.2) +
    10 * gaussian(u, mouth - 8, 24, 7) -
    4 * gaussian(u, mouth - 22, 25, 5) +
    11 * gaussian(u, y - 362, 32, 16)
  );
}

// The illustration supplies local tone. A restrained warm range preserves the
// bronze finish while keeping the ink contours around the eyes, nose and lips.
function portraitTone(photo, x, y, out) {
  // Average over the fine engraving lines on the cheeks and forehead. Use
  // a smaller radius at the eyelids, nostrils and lips to keep their edges.
  const eye = gaussian(Math.abs(x - 235) - 49, y - 220, 37, 20);
  const detail = Math.max(eye, gaussian(x - 228, y - 300, 47, 43));
  const radius = 2.2 - 1.5 * detail;
  let ink = 0;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const [r, g, b] = photo(x + radius * i, y + radius * j);
      ink += (0.28 * r + 0.56 * g + 0.16 * b) * (i || j ? 1 : 2);
    }
  const v = T.MathUtils.clamp((ink / 10 - 19) / 215, 0, 1);
  const t = 0.1 + (0.59 + 0.24 * eye) * Math.pow(v, 1.12);
  return out.setRGB(t, t * 0.862, t * 0.694, T.SRGBColorSpace);
}
function rings(parent, m, rows, sides, vertex) {
  const p = [],
    rgb = [],
    tri = [];
  const tint = new T.Color();
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j < sides; j++) {
      const [x, y, z] = vertex(i / rows, (j * 2 * PI) / sides, tint);
      p.push(x - 248, 223 - y, z);
      rgb.push(tint.r, tint.g, tint.b);
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      if (i < rows) tri.push(a, a + sides, b, b, a + sides, b + sides);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  geo.setIndex(tri);
  geo.computeVertexNormals();
  mesh(parent, geo, m);
}
export function xaawoHead(parent, photo) {
  const head = group(parent, 957, -582, 8);
  head.scale.setScalar(0.627);
  head.rotation.x = -0.16;
  const bronze = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.24,
    roughness: 0.49,
    side: T.DoubleSide,
  });
  const shade = new T.Color(0x534437);
  const rows = [
    [84, 196, 306, 56, 0],
    [116, 162, 337, 94, 0],
    [154, 149, 350, 112, 1],
    [192, 143, 357, 121, 2],
    [225, 143, 359, 123, 3],
    [254, 145, 360, 118, 4],
    [278, 149, 353, 112, 7],
    [304, 157, 345, 102, 14],
    [325, 168, 335, 93, 21],
    [345, 181, 319, 83, 27],
    [364, 202, 290, 62, 46],
    [378, 219, 264, 42, 60],
    [385, 232, 250, 15, 78],
    [386, 240, 242, 1, 78],
  ];
  const profile = (pts) =>
    new T.CatmullRomCurve3(pts, false, "catmullrom", 0.38);
  const outline = profile(rows.map(([y, l, r]) => V(l, y, r)));
  const volume = profile(rows.map(([y, , , d, z]) => V(d, y, z)));
  rings(head, bronze, 216, 304, (t, a, color) => {
    const { x: l, y, z: r } = outline.getPoint(t),
      { x: d, z } = volume.getPoint(t);
    const c = cos(a),
      x = (l + r + sin(a) * (r - l)) / 2;
    const blend = smooth(c, 0.08, 0.58);
    const h = z + d * Math.sign(c) * Math.abs(c) ** 0.72 + blend * relief(x, y);
    if (blend > 0) portraitTone(photo, x, y, color).lerp(shade, 1 - blend);
    else color.copy(shade);
    return [x, y, h];
  });
  const scarf = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.37,
    roughness: 0.4,
    side: T.DoubleSide,
  });
  rings(head, scarf, 104, 144, (t, a, color) => {
    const c = cos(a),
      s = sin(a);
    const rim = 133 + 122 * (1 - c) + 18 * s;
    const lat = Math.acos((218 - rim) / 172) * t;
    const band =
      5.6 * t + 0.39 * s + 0.48 * sin(2 * a - 2 * t) * t + 0.14 * sin(3 * a);
    const wave = sin(2 * PI * band);
    const fold = (4 * wave + 1.65 * cos(4 * PI * band)) * smooth(t, 0, 0.25);
    const bulge = fold + 3 * exp(-(((1 - t) / 0.033) ** 2));
    const x = 259 + (153 + bulge) * s * sin(lat) - 20 * c * t;
    const y = 218 - (172 + bulge) * cos(lat);
    const z = -30 + (182 + bulge) * c * sin(lat);
    const v =
      0.38 +
      0.077 * wave +
      0.06 * c +
      0.092 * cos(14 * a + 8 * t) * Math.max(0, -c);
    color.setRGB(v, v * 0.87, v * 0.7, T.SRGBColorSpace);
    return [x, y, z];
  });
  const earring = mat(0xb18d59, 0.59, 0.27),
    ear = mat(0x624b36, 0.27, 0.5),
    braid = mat(0x2d2822, 0.34, 0.57);
  for (const side of [-1, 1]) {
    const x = side === 1 ? 362 : 151;
    oval(head, ear, x - 248, -52, 22, 16, 28, 13);
    oval(head, braid, x - 248, -49, 32, 8, 14, 4);
    const hoop = mesh(
      head,
      new T.TorusGeometry(14, 2.8, 10, 36),
      earring,
      x - 248,
      -84,
      33,
    );
    hoop.scale.y = 1.14;
    hoop.rotation.y = 0.51 * side;
    for (let j = 0; j < 9; j++)
      oval(
        head,
        braid,
        side * (99 - j * 4),
        -72 - j * 9,
        -42 + 6 * sin(j * 2),
        16,
        13,
        19,
      );
  }
  oval(head, braid, 8, -89, -115, 79, 59, 49);
}
