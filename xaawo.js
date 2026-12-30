import { xaawoHead } from "./xaawo-head";
import * as T from "three";
import { V, group, oval, mesh, mat, rod } from "./geometry";

// Dimensions are registered to the 2000 x 1332 front photograph. Other
// photographs supply the side and back of the robe and the lower skirt.
const scale = 0.00137,
  ground = 2440;
export const xaawoBase = 5.04;
export const xaawoHeight = xaawoBase + scale * ground;
const dark = mat(0x322d28, 0.43, 0.39),
  metal = mat(0x776047, 0.48, 0.35),
  edge = mat(0x967853, 0.44, 0.37);
const patina = mat(0x929075, 0.28, 0.42);
const tau = Math.PI * 2;
const { sin, cos, exp } = Math;
const smooth = T.MathUtils.smoothstep;
const bell = (x, y, w, h) => exp(-((x / w) ** 2 + (y / h) ** 2));
const point = ([x, y, z]) => V(x, -y - 0.2 * z, z);
function line(p, m, path, r, n = 22) {
  const curve = new T.CatmullRomCurve3(path.map(point));
  return mesh(p, new T.TubeGeometry(curve, n, r, 8), m);
}
function bar(p, m, a, b, r, t = r) {
  return rod(p, m, point(a).toArray(), point(b).toArray(), r, t, 24);
}

// Sample the bronze, excluding blue sky and vegetation at silhouette edges.
function sample(fn, x, y, fallback) {
  const [r, g, b] = fn(x, y);
  if (r === undefined || b > r + 75 || g > r + 43 || g > b + 60)
    return fallback;
  return new T.Color().setRGB(r / 255, g / 255, b / 255, T.SRGBColorSpace);
}
function surfaceBuilder(g, photos) {
  const base = new T.Color(0x514639),
    bright = new T.Color(0x91795b);
  const bronze = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.24,
    side: T.DoubleSide,
  });
  // Rows define image height, left and right contours, depth and depth offset.
  return function surface(
    rows,
    {
      around = 88,
      steps = 72,
      shape = () => 0,
      region = "front",
      hem = () => 0,
    } = {},
  ) {
    const spline = (pts) =>
      new T.CatmullRomCurve3(pts, false, "catmullrom", 0.38);
    const plan = spline(rows.map(([y, l, r]) => V(l, y, r)));
    const side = spline(rows.map(([y, , , d, z = 0]) => V(d, y, z)));
    const pos = [],
      colors = [],
      index = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        { x: l, y, z: r } = plan.getPoint(t),
        { x: d, z: cz } = side.getPoint(t);
      for (let j = 0; j < around; j++) {
        const a = (tau * j) / around,
          s = sin(a),
          c = cos(a);
        const x = (l + r + s * (r - l)) / 2;
        const relief = shape(x, y, a, c, t),
          v = y + hem(a, t);
        const z = cz + (d + relief) * c;
        const pt = point([x + s * relief, v, z]);
        pos.push(pt.x, pt.y, pt.z);
        const col = base.clone();
        // Use angle-dependent colour weights so no photographic plane appears in profile.
        if (region === "robe") {
          const backY = 177 + (y - 1210) * 0.162;
          const backX = 337 - (x - 930) * 0.163 + 0.024 * (y - 1210);
          if (backY < 332 && backY > 36)
            col.lerp(
              sample(photos.back, backX, backY, base),
              smooth(-c, 0.16, 0.85) * 0.78,
            );
        }
        if (region === "robe" || region === "skirt") {
          const sy = 403 + (v - 1210) * 0.318;
          const sx = 419 + 0.115 * (x - 928) - 0.266 * z - 0.021 * (y - 1210);
          const weight =
            region === "skirt" ? 0.69 : 0.55 * smooth(s, 0.12, 0.77);
          if (sy > 277 && sy < 804)
            col.lerp(sample(photos.side, sx, sy, base), weight);
          if (y > 1200 && c > 0) {
            const fx = 301 + (x - 920) * 0.164,
              fy = 254 + (v - 1210) * 0.154;
            if (fy < 419)
              col.lerp(
                sample(photos.detail, fx, fy, base),
                0.86 * smooth(c, 0.15, 0.88) * smooth(y, 1200, 1350),
              );
          }
        }
        if (region !== "skirt" && y < 1331) {
          const weight = smooth(c, 0.02, 0.57) * (1 - smooth(y, 1250, 1331));
          col.lerp(sample(photos.front, x - s * 2.2, y, base), weight);
        }
        const highlight = 0.055 * Math.max(0, relief / 6);
        col
          .lerp(bright, Math.min(0.17, highlight))
          .multiplyScalar(1.04 + 0.03 * sin(x * 3 + y * 7));
        colors.push(col.r, col.g, col.b);
        const k = i * around + j,
          b = i * around + ((j + 1) % around);
        if (i < steps) index.push(k, k + around, b, b, k + around, b + around);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    mesh(g, geo, bronze);
  };
}

function neck(g, skin) {
  skin(
    [
      [624, 920, 1009, 47],
      [679, 902, 1017, 58],
      [723, 897, 1012, 60],
      [760, 877, 1019, 74],
      [795, 839, 1063, 96],
      [840, 810, 1114, 108],
    ],
    { steps: 64 },
  );
}

function drapery(g, skin) {
  // The one-shoulder wrap falls diagonally into the thin double belt.
  skin(
    [
      [750, 794, 833, 42],
      [769, 761, 907, 82],
      [792, 736, 1061, 104],
      [824, 718, 1129, 121],
      [864, 708, 1154, 127],
      [906, 725, 1142, 135],
      [943, 743, 1137, 140],
      [1013, 755, 1125, 118],
      [1067, 761, 1108, 104],
      [1144, 746, 1091, 102],
      [1179, 744, 1086, 111],
      [1200, 780, 1071, 100],
      [1219, 800, 1050, 90],
    ],
    {
      region: "robe",
      around: 160,
      steps: 175,
      shape(x, y, a, c) {
        const u = (y - 750) / 450;
        const fall =
          a +
          0.0034 * (y - 1000) +
          0.22 * sin(2 * a + u * 3) +
          0.13 * cos(4 * a + u);
        const back = a - 0.005 * y + 0.1 * cos(5 * a - y * 0.014);
        const fold = c > 0 ? fall : back;
        const pleats =
          3.1 * sin(16 * fold) + 2.6 * cos(23 * fold) + 1.4 * cos(47 * fold);
        return (
          (c > 0 ? 27 * bell(Math.abs(x - 947) - 90, y - 937, 76, 83) : 0) +
          pleats * smooth(y, 780, 930) +
          1.4 * sin(0.05 * y + 8 * a)
        );
      },
    },
  );
  skin(
    [
      [1189, 785, 1063, 104],
      [1199, 774, 1071, 109],
      [1210, 771, 1075, 108],
      [1222, 777, 1071, 107],
      [1229, 787, 1060, 102],
    ],
    {
      steps: 21,
      shape: (x, y, a) => 2.2 * cos((y - 1199) * 0.31) + 1.4 * sin(5 * a),
    },
  );
  // Underskirt and ankle-length pleats behind the raised, uneven outer hem.
  skin(
    [
      [1540, 749, 1115, 146, 1],
      [1837, 745, 1100, 140, 11],
      [2113, 744, 1108, 137, 2],
      [2285, 732, 1121, 142, -1],
      [2417, 707, 1140, 158, -10],
      [2435, 709, 1143, 154, -10],
    ],
    {
      region: "skirt",
      steps: 114,
      around: 134,
      shape: (x, y, a) =>
        6 * sin(18 * a + 0.002 * y) +
        3 * cos(35 * a + 0.007 * y) +
        2 * sin(53 * a - 0.003 * y),
    },
  );
  skin(
    [
      [1210, 783, 1064, 105],
      [1264, 755, 1092, 124],
      [1368, 726, 1133, 147],
      [1484, 706, 1149, 162],
      [1612, 711, 1154, 159],
      [1752, 722, 1128, 151],
      [1884, 729, 1121, 149],
      [2018, 723, 1115, 147],
      [2100, 715, 1116, 146],
    ],
    {
      region: "robe",
      steps: 188,
      around: 178,
      hem: (a, t) =>
        t ** 3 * (-167 * sin(a) - 34 * cos(3 * a) + 19 * sin(7 * a)),
      shape(x, y, a, c, t) {
        const u =
          a +
          0.0026 * (y - 1225) +
          0.29 * sin(2 * a + 0.003 * y) +
          0.12 * cos(3 * a + 0.006 * y);
        const fan = a - 0.0047 * (y - 1340) + 0.43 * cos(a + 0.007 * y);
        const f = c > 0 ? u : fan;
        return (
          5.9 * cos(13 * f) +
          4.3 * sin(19 * f) +
          2.8 * cos(28 * f) +
          1.4 * cos(43 * f) +
          6 * t ** 3 +
          21 * bell(a - 0.98, y - 1495, 0.28, 96) +
          12 * bell(a - 2.7, y - 1480, 0.88, 139) * sin(0.05 * y + 5 * a)
        );
      },
    },
  );
  for (const s of [-1, 1]) oval(g, dark, 922 + 99 * s, -2414, 94, 64, 26, 99);
}

function arms(g, skin) {
  skin(
    [
      [301, 733, 805, 31, 425],
      [358, 725, 782, 30, 406],
      [425, 702, 765, 35, 354],
      [522, 659, 749, 43, 275],
      [596, 640, 731, 46, 213],
      [653, 650, 744, 48, 167],
      [703, 666, 763, 51, 120],
      [757, 688, 820, 65, 66],
      [822, 710, 829, 68, 34],
      [879, 729, 792, 37, 17],
    ],
    { steps: 109 },
  );
  skin(
    [
      [821, 1071, 1112, 24],
      [842, 1079, 1154, 44],
      [878, 1095, 1181, 53],
      [934, 1118, 1199, 48],
      [1024, 1126, 1217, 44],
      [1136, 1151, 1238, 46, 15],
      [1188, 1159, 1246, 45, 29],
      [1268, 1151, 1235, 41, 70],
      [1331, 1144, 1222, 37, 102],
      [1435, 1108, 1171, 35, 137],
      [1481, 1083, 1142, 31, 154],
      [1533, 1070, 1110, 21, 151],
    ],
    { steps: 110 },
  );
  // Fingertips pull the cloth up at the hip.
  for (let k = 0; k < 4; k++)
    line(
      g,
      dark,
      [
        [1103 + k * 12, 1463, 174 - k * 7],
        [1085 + k * 12, 1505, 182 - k * 7],
        [1054 + k * 13, 1550 - k * 9, 170 - k * 6],
        [1052 + k * 13, 1559 - k * 9, 160 - k * 6],
      ],
      7.9,
    );
  line(
    g,
    metal,
    [
      [1108, 1453, 166],
      [1083, 1469, 179],
      [1062, 1501, 173],
    ],
    8,
  );
  // Raised palm, thumb and four fingers curling around the handle.
  skin(
    [
      [247, 771, 791, 19, 419],
      [259, 747, 811, 36, 423],
      [289, 728, 809, 45, 424],
      [332, 726, 803, 42, 419],
      [372, 725, 774, 28, 403],
    ],
    { steps: 54 },
  );
  for (let k = 0; k < 4; k++) {
    const y = 261 + k * 21;
    line(
      g,
      k % 2 ? edge : metal,
      [
        [735 + k * 2, y + 18, 430],
        [758, y + 3, 458],
        [791, y, 467],
        [810, y + 6, 453],
        [804, y + 12, 437],
      ],
      10.6,
    );
  }
  line(
    g,
    metal,
    [
      [800, 304, 405],
      [805, 272, 421],
      [821, 258, 431],
    ],
    11,
  );
}

function torch(g, skin) {
  bar(g, metal, [792, 407, 438], [750, 141, 438], 16.9, 17.7);
  bar(g, dark, [791, 405, 438], [792, 411, 438], 16, 14);
  bar(g, patina, [747, 158, 438], [739, 108, 438], 60, 58);
  bar(g, dark, [748, 159, 438], [748, 163, 438], 58, 56);
  skin(
    [
      [18, 701, 717, 9, 438],
      [24, 680, 745, 23, 438],
      [38, 655, 760, 32, 438],
      [54, 641, 768, 40, 438],
      [63, 661, 771, 42, 438],
      [86, 684, 774, 45, 438],
      [113, 695, 779, 42, 438],
      [129, 711, 768, 36, 438],
    ],
    {
      steps: 65,
      shape: (x, y, a) =>
        3.1 * cos(12 * a + 0.02 * y) + 1.4 * sin(21 * a + 0.025 * y),
    },
  );
  for (let i = 0; i < 7; i++) {
    const s = i / 6;
    line(
      g,
      patina,
      [
        [699 + 75 * s, 113, 451 + 25 * sin(s * Math.PI)],
        [682 + 86 * s, 72, 452 + 23 * sin(s * Math.PI)],
        [655 + 82 * s, 38 - 13 * s, 450 + 14 * sin(s * Math.PI)],
        [644 + 67 * s, 54 - 32 * s, 441],
      ],
      2.65,
    );
  }
}

function arrow(g) {
  // The fletching is in front of the dress and the triangular point exits behind.
  const tail = V(1080, 1148, 391),
    tip = V(817, 1025, -492);
  const dir = tip.clone().sub(tail).normalize();
  const along = (n) => tail.clone().addScaledVector(dir, n).toArray();
  bar(g, dark, tail.toArray(), tip.toArray(), 4.7);
  const normal = V(0.13, 1, -0.04).normalize();
  function fin(from, to, width, m, axis) {
    const a = point(along(from)),
      b = point(along(to));
    const geo = new T.BufferGeometry().setFromPoints([
      a,
      b.clone().addScaledVector(axis, width),
      b.clone().addScaledVector(axis, -width),
    ]);
    geo.computeVertexNormals();
    const face = m.clone();
    face.side = T.DoubleSide;
    mesh(g, geo, face);
  }
  const length = tail.distanceTo(tip);
  fin(length + 18, length - 32, 18, dark, normal);
  fin(length + 18, length - 32, 11, metal, V(1, 0, 0));
  for (const axis of [normal, V(1, 0, 0)]) fin(99, 4, 15, metal, axis);
}

export function xaawoFigure(parent, photos) {
  const g = group(parent, -944 * scale, ground * scale, 0);
  g.scale.setScalar(scale);
  const skin = surfaceBuilder(g, photos);
  neck(g, skin);
  xaawoHead(g, photos.face);
  drapery(g, skin);
  arms(g, skin);
  torch(g, skin);
  arrow(g);
}
