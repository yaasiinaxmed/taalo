import * as T from "three";
import { V, group, mesh, box, oval, rod, mat, plaque, batch } from "./geometry";
import { mineral } from "./landmarks";
import { sculpt } from "./portrait";

const summit = 6.08;
const scale = 0.00825;
const patina = mat(0x43433e, 0.35, 0.46),
  leather = mat(0x292827, 0.32, 0.45),
  steel = mat(0x737a78, 0.62, 0.32);

// The broad stone tower has projecting frames on both long sides.
function pedestal(p) {
  const limestone = mineral("#d4bc9f", 0.062);
  const inlay = mineral("#a95e43", 0.12, (ctx, w, h) => {
    for (let i = 0; i < 21; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 52);
      ctx.bezierCurveTo(120, i * 52 - 30, 310, i * 52 + 39, 512, i * 52 - 67);
      ctx.lineWidth = 1 + (i % 4);
      ctx.strokeStyle = "#f6d1a758";
      ctx.stroke();
    }
  });
  function tiles(g, m, x, y, z, w, h, cols, rows) {
    const a = w / cols,
      b = h / rows;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const tile = box(
          g,
          m,
          x - w / 2 + (i + 0.5) * a,
          y - h / 2 + (j + 0.5) * b,
          z,
          a - 0.006,
          b - 0.006,
          0.055,
        );
        if ((i + j) % 2) tile.rotation.z = Math.PI;
      }
  }
  for (let n = 0; n < 4; n++) {
    box(
      p,
      limestone,
      0,
      0.089 + n * 0.176,
      0,
      5.32 - 0.42 * n,
      0.178,
      4.16 - 0.39 * n,
    );
  }
  box(p, limestone, 0, 3.22, 0, 3.01, 5.04, 1.86);
  for (let i = 0; i < 4; i++) {
    const side = group(p);
    side.rotation.y = (i * Math.PI) / 2;
    const end = i % 2 === 1;
    const width = end ? 1.86 : 3.01,
      depth = end ? 1.505 : 0.93;
    tiles(
      side,
      limestone,
      0,
      3.22,
      depth + 0.022,
      width,
      5.04,
      end ? 4 : 7,
      12,
    );
    const frame = group(side, 0, 0, depth + 0.05);
    const w = end ? 1.59 : 2.32,
      h = end ? 4.73 : 4.38,
      d = end ? 0.096 : 0.48,
      border = end ? 0.19 : 0.393;
    box(frame, limestone, 0, 0.7 + h / 2, d / 2, w, h, d);
    const trimZ = d + 0.103;
    for (const s of [-1, 1]) {
      tiles(
        frame,
        limestone,
        (s * (w - border)) / 2,
        0.7 + h / 2,
        trimZ,
        border,
        h,
        1,
        10,
      );
      box(
        frame,
        limestone,
        (s * (w - border)) / 2,
        0.7 + h / 2,
        d + 0.043,
        border,
        h,
        0.087,
      );
    }
    for (const y of [0.88, 0.52 + h])
      box(frame, limestone, 0, y, d + 0.064, w - 2 * border, 0.36, 0.13);
    tiles(
      frame,
      inlay,
      0,
      0.7 + h / 2,
      d + 0.035,
      end ? 0.84 : 0.91,
      h - 1.1,
      2,
      14,
    );
  }
  box(p, limestone, 0, 5.81, 0, 2.82, 0.14, 1.66);
  box(p, patina, 0, 5.98, 0, 2.59, 0.2, 1.39);
  plaque(p, 4, 0.875, 1.61, 1.04);
  for (let n = 0; n < 5; n++) {
    const h = (5 - n) * 0.139;
    box(p, limestone, -1.96 - n * 0.217, h / 2, 0, 0.22, h, 1.45);
  }
}

function cord(g, path, r, m = leather) {
  const curve = new T.CatmullRomCurve3(path.map(([x, y, z]) => V(x, -y, z)));
  mesh(g, new T.TubeGeometry(curve, 22, r, 8, false), m);
}
function horse(g, cast) {
  // Cross sections follow the side profile in the 630 by 420 photograph.
  cast([
    [201, 241, 269, 13],
    [208, 216, 339, 30],
    [223, 206, 386, 44],
    [245, 201, 405, 48],
    [266, 204, 398, 46],
    [281, 243, 377, 33],
    [290, 315, 360, 12],
  ]);
  cast([
    [207, 220, 261, 15, 14],
    [221, 208, 275, 24, 18],
    [251, 201, 276, 28, 20],
    [284, 201, 270, 24, 24],
    [304, 190, 240, 16, 28],
    [321, 180, 209, 11, 29],
    [341, 178, 194, 8, 31],
    [367, 169, 183, 7, 32],
    [378, 173, 187, 8, 34],
    [391, 177, 201, 11, 34],
    [394, 179, 200, 10, 34],
  ]);
  cast(
    [
      [251, 219, 261, 19, -22],
      [280, 213, 258, 17, -25],
      [310, 217, 241, 12, -27],
      [327, 223, 242, 9, -28],
      [352, 240, 251, 6, -29],
      [369, 249, 263, 7, -30],
      [383, 260, 282, 9, -30],
      [394, 261, 282, 10, -30],
    ],
    undefined,
    40,
  );
  cast([
    [112, 400, 422, 11],
    [122, 377, 431, 21],
    [147, 365, 423, 27],
    [178, 358, 425, 30],
    [206, 353, 431, 38],
    [231, 350, 432, 41],
    [260, 358, 426, 36],
    [277, 367, 411, 25],
    [287, 375, 405, 12],
  ]);
  cast(
    [
      [232, 378, 411, 18, 22],
      [263, 372, 413, 20, 26],
      [285, 375, 404, 14, 27],
      [317, 377, 392, 9, 29],
      [366, 374, 386, 7, 29],
      [379, 378, 391, 9, 29],
      [391, 382, 404, 11, 30],
      [394, 382, 405, 10, 30],
    ],
    undefined,
    44,
  );
  cast(
    [
      [249, 378, 409, 17, -26],
      [275, 390, 414, 13, -28],
      [291, 420, 437, 10, -29],
      [300, 425, 442, 9, -29],
      [312, 417, 433, 7, -29],
      [332, 403, 414, 6, -30],
      [337, 395, 412, 8, -30],
      [348, 391, 408, 6, -30],
    ],
    undefined,
    40,
  );
  cast([
    [105, 408, 426, 6],
    [114, 396, 435, 16],
    [128, 396, 445, 20],
    [141, 410, 463, 18],
    [148, 428, 473, 16],
    [156, 443, 473, 12],
    [164, 450, 474, 9],
    [171, 457, 468, 4],
  ]);
  for (const s of [-1, 1]) {
    rod(g, patina, [420, -117, s * 9], [426 + s * 4, -95, s * 13], 6, 0.6);
    oval(g, leather, 432, -126, 18 * s, 3.9, 3.3, 1.8);
    oval(g, leather, 465, -148, s * 12, 4, 3, 2);
    cord(
      g,
      [
        [416, 112, s * 12],
        [427, 135, s * 22],
        [454, 165, s * 13],
        [468, 143, s * 9],
      ],
      2,
    );
    cord(
      g,
      [
        [457, 162, s * 13],
        [428, 176, s * 31],
        [392, 183, s * 38],
        [355, 172, s * 33],
      ],
      1.9,
    );
    cord(
      g,
      [
        [424, 171, s * 15],
        [395, 181, s * 31],
        [365, 173, s * 22],
      ],
      2.2,
    );
    cord(
      g,
      [
        [430, 228, s * 12],
        [420, 211, s * 29],
        [381, 197, s * 36],
        [361, 198, s * 22],
      ],
      2.4,
    );
  }
  for (let j = 0; j < 14; j++) {
    const k = j / 13;
    cord(
      g,
      [
        [410 - 43 * k, 114 + 29 * k, 0],
        [386 - 28 * k, 117 + 36 * k, 4],
        [373 - 14 * k, 135 + 41 * k, 8],
      ],
      3.05,
      j % 3 ? leather : patina,
    );
  }
}
function tail(g, vertical) {
  for (let j = 0; j < 12; j++) {
    const z = (j - 6) * 1.75,
      t = j * 0.91;
    cord(
      g,
      vertical
        ? [
            [227, 215, z],
            [190, 227, z],
            [179 + t, 266, z],
            [175 + t, 316, z],
            [175 + t, 349 + (j % 4) * 2, z],
          ]
        : [
            [225, 215, z],
            [190 + t, 223, z],
            [164 + t, 274, z],
            [145 + t, 294, z],
            [116 + t, 311 + Math.sin(j) * 4, z],
          ],
      3.48,
      j % 4 ? leather : patina,
    );
  }
}
function rider(g, cast) {
  // Draped coat, forward boot, wrapped head covering and scabbard.
  cast([
    [76, 316, 328, 6],
    [81, 310, 330, 9],
    [87, 309, 334, 11],
    [93, 306, 330, 10],
    [99, 305, 331, 9],
    [103, 308, 325, 8],
  ]);
  const ivory = mat(0xe4e1d8, 0.12, 0.6);
  for (let n = 0; n < 4; n++) {
    const wrap = oval(
      g,
      ivory,
      318 + n * 0.9,
      -81 + n * 3,
      0,
      16 - n * 1.5,
      6.5,
      14 - n * 0.88,
    );
    wrap.rotation.z = 0.41;
  }
  oval(g, leather, 326, -95, 2, 6, 6, 8);
  cast(
    [
      [97, 308, 319, 8],
      [107, 299, 336, 19],
      [125, 296, 339, 23],
      [153, 295, 337, 20],
      [164, 295, 337, 21],
      [187, 289, 348, 28],
      [202, 290, 361, 33],
      [217, 309, 363, 35],
    ],
    (x, y, a) => 1.27 * Math.cos(11 * a + 0.08 * y),
  );
  for (const s of [-1, 1]) {
    cast(
      [
        [176, 307, 335, 15, 19 * s],
        [193, 308, 351, 18, 32 * s],
        [207, 319, 364, 17, 43 * s],
        [216, 335, 365, 15, 48 * s],
        [244, 337, 359, 13, 52 * s],
        [268, 335, 353, 11, 51 * s],
        [280, 336, 366, 10, 52 * s],
        [288, 334, 367, 9, 52 * s],
      ],
      undefined,
      44,
    );
    cord(
      g,
      [
        [333, 229, 54 * s],
        [333, 282, 57 * s],
        [352, 289, 56 * s],
        [362, 281, 54 * s],
        [355, 223, 49 * s],
      ],
      1.52,
    );
  }
  rod(g, leather, [292, -95, -6], [286, -184, -10], 2, 5);
  for (let i = 0; i < 8; i++) oval(g, patina, 291, -133 - i * 6, -8, 9, 6, 15);
  rod(g, patina, [319, -125, -13], [341, -164, -26], 11, 8);
  rod(g, patina, [341, -164, -26], [364, -171, -27], 9, 6);
  oval(g, leather, 363, -171, -27, 7, 8, 7);
}
function weapon(g, cast, upright) {
  if (upright) {
    rod(g, patina, [317, -119, 16], [337, -158, 31], 14, 10);
    rod(g, patina, [337, -158, 31], [352, -155, 34], 10, 7);
    oval(g, patina, 351, -154, 34, 8, 9, 7);
    rod(g, leather, [350, -169, 33], [350, -132, 33], 3);
    rod(g, steel, [339, -134, 33], [361, -134, 33], 2);
    rod(g, steel, [350, -134, 33], [346, -61, 33], 3.6, 2.8);
    rod(g, steel, [346, -61, 33], [346, -52, 33], 2.8, 0);
    oval(g, leather, 366, -172, 43, 24, 27, 6);
    mesh(
      g,
      new T.TorusGeometry(25, 1.45, 8, 48),
      patina,
      366,
      -172,
      43,
    ).scale.x = 0.93;
    oval(g, patina, 366, -172, 49, 6, 6, 2.5);
  } else {
    cast([
      [106, 306, 322, 6, 15],
      [110, 302, 351, 11, 20],
      [113, 301, 389, 13, 23],
      [122, 300, 394, 13, 24],
      [129, 312, 369, 11, 23],
      [132, 338, 354, 5, 23],
    ]);
    oval(g, patina, 392, -117, 25, 10, 10, 9);
    for (let n = 0; n < 4; n++)
      oval(g, leather, 387 + n * 4, -118 + n * 0.3, 32, 2.8, 6, 4);
    rod(g, leather, [380, -119, 25], [409, -110, 25], 3);
    rod(g, steel, [401, -122, 25], [405, -103, 25], 1.6);
    const edge = new T.Shape();
    edge.moveTo(404, -113);
    edge.quadraticCurveTo(468, -105, 487, -86);
    edge.quadraticCurveTo(448, -100, 404, -104);
    edge.closePath();
    mesh(
      g,
      new T.ExtrudeGeometry(edge, {
        depth: 2.6,
        bevelSize: 0.6,
        bevelThickness: 0.5,
      }),
      steel,
      0,
      0,
      24,
    );
  }
}
export function axmed(p, sample) {
  pedestal(p);
  // Reject bright sky pixels along the silhouette while retaining the bronze highlights.
  const bronzeSample = (x, y) => {
    const pixel = sample(x, y);
    return pixel[2] > 187 ? [76, 76, 74] : pixel;
  };
  function mount(parent) {
    const g = group(parent, -301 * scale, summit + 394 * scale, 0);
    g.scale.setScalar(scale);
    return g;
  }
  const g = mount(p),
    cast = sculpt(g, bronzeSample, 0x414342, 0.24);
  horse(g, cast);
  rider(g, cast);
  batch(p);
  const poses = [false, true].map((upright) => {
    const variant = group(p),
      body = mount(variant);
    weapon(body, sculpt(body, bronzeSample, 0x414342, 0.24), upright);
    tail(body, upright);
    batch(variant);
    variant.visible = !upright;
    return variant;
  });
  p.userData.upright = (on) => {
    poses[0].visible = !on;
    poses[1].visible = on;
  };
}
