import * as T from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import helvetiker from "three/examples/fonts/helvetiker_bold.typeface.json";
import {
  group,
  mesh,
  mat,
  box,
  cyl,
  rod,
  oval,
  batch,
  texture,
} from "./geometry";
import { mineral } from "./landmarks";
import { sculpt, faceRelief } from "./portrait";

const font = new FontLoader().parse(helvetiker);
function sign(p, text, width, m) {
  const geo = new TextGeometry(text, {
    font,
    size: 0.48,
    depth: 0.046,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.center();
  geo.computeBoundingBox();
  const o = mesh(p, geo, m, 0, 5.125, 1.481);
  o.scale.x = width / (geo.boundingBox.max.x - geo.boundingBox.min.x);
}
// The three blue capitals form the actual supports of the roof.
function letters(p) {
  const blue = mat(0x0052bb, 0.16, 0.22),
    steel = mat(0x8795a5, 0.48, 0.42);
  const shapes = [
    [
      [0, 0],
      [1.06, 0],
      [1.06, 0.99],
      [0.3, 0.99],
      [0.3, 1.4],
      [1.06, 1.4],
      [1.06, 1.7],
      [0, 1.7],
      [0, 0.69],
      [0.76, 0.69],
      [0.76, 0.28],
      [0, 0.28],
    ],
    [
      [0.47, 0],
      [0.78, 0],
      [0.78, 0.72],
      [1.25, 1.7],
      [0.91, 1.7],
      [0.625, 1.024],
      [0.34, 1.7],
      [0, 1.7],
      [0.47, 0.72],
    ],
    [
      [0, 0],
      [1.06, 0],
      [1.06, 0.3],
      [0.31, 0.3],
      [0.31, 1.7],
      [0, 1.7],
    ],
  ];
  shapes.forEach((path, index) => {
    const s = new T.Shape(path.map(([x, y]) => new T.Vector2(x, y)));
    const x = [-2.08, -0.625, 1.02][index];
    for (const [m, z, depth] of [
      [steel, -0.89, 1.78],
      [blue, 0.916, 0.059],
      [blue, -0.969, 0.06],
    ]) {
      mesh(
        p,
        new T.ExtrudeGeometry(s, {
          depth,
          bevelThickness: 0.011,
          bevelSize: 0.008,
          bevelSegments: 2,
        }),
        m,
        x,
        3.045,
        z,
      );
    }
  });
}
function reader(p, photo) {
  const green = mat(0x52615b, 0.28, 0.45),
    dark = mat(0x2a3734, 0.36, 0.47),
    pages = mat(0xe5e0cf);
  const scale = 0.006;
  const g = group(p, -744 * scale, 5.51 + 690 * scale, 0);
  g.scale.setScalar(scale);
  const cast = sculpt(g, photo, 0x58635c, 0.2);
  for (const s of [-1, 1]) {
    const x = 744 + 19 * s;
    rod(g, green, [x, -531, 0], [x, -680, 0], 18, 12, 16);
    oval(g, dark, x, -682, 8, 14, 8, 24);
    rod(g, green, [744 + s * 36, -434, 1], [744 + s * 49, -473, 8], 15, 10);
    rod(g, green, [744 + s * 49, -473, 8], [744 + s * 25, -450, 43], 11, 8);
  }
  cast(
    [
      [348, 740, 751, 6],
      [351, 733, 757, 13],
      [361, 725, 763, 19],
      [380, 727, 762, 18],
      [394, 734, 756, 14, 4],
      [401, 740, 750, 7, 7],
    ],
    (x, y, a, c) => 1.2 * faceRelief((x - 744) / 1.25, (y - 370) / 1.35, a, c),
  );
  cast(
    [
      [390, 733, 755, 11],
      [406, 729, 761, 17],
      [420, 704, 785, 25],
      [437, 700, 789, 24],
      [464, 709, 779, 22],
      [480, 713, 777, 22],
      [507, 707, 783, 26],
      [539, 701, 791, 29],
    ],
    (x, y, a) =>
      y > 481 ? 1.7 * Math.cos(a * 13 + 0.03 * y) : 0.53 * Math.sin(12 * a),
  );
  cyl(g, dark, 744, -481, 0, 34, 7).scale.z = 0.68;
  const book = group(g, 744, -437, 43);
  book.rotation.x = -0.49;
  for (const s of [-1, 1]) {
    const half = group(book, s * 22, 3, 0);
    half.rotation.y = s * 0.24;
    half.rotation.z = s * 0.1;
    box(half, dark, 0, 0, 0, 46, 39, 5);
    box(half, pages, 0, 1, -5, 44, 38, 7);
    oval(g, green, 744 + s * 25, -450, 54, 9, 13, 6);
    for (let k = 0; k < 4; k++)
      rod(
        g,
        green,
        [744 + s * (21 + k * 3), -456, 58],
        [744 + s * (17 + k * 3), -441, 59],
        1.9,
        1.4,
      );
  }
}
function marbleBase(p, founders) {
  const marble = mineral("#d4d2cf", 0.055, (c, w, h) => {
    c.lineWidth = 1.6;
    c.strokeStyle = "#94949780";
    for (let j = 0; j < 10; j++) {
      c.beginPath();
      c.moveTo((j * w) / 10, 0);
      c.lineTo((j * w) / 10, h);
      c.stroke();
    }
    for (let j = 0; j < 6; j++) {
      c.beginPath();
      c.moveTo(0, (j * h) / 6);
      c.lineTo(w, (j * h) / 6);
      c.stroke();
    }
  });
  box(p, marble, 0, 1.52, 0, 7.45, 3.04, 3.6);
  const trim = mat(0x5a534f, 0.34, 0.47);
  box(p, trim, 0, 1.537, 1.855, 1.75, 1.71, 0.16);
  box(p, trim, 0, 2.4, 1.96, 3.13, 0.09, 0.45);
  box(p, mat(0xe0d8d4), 0, 1.537, 1.948, 1.67, 1.66, 0.012);
  const portrait = mesh(
    p,
    new T.PlaneGeometry((1.44 * 619) / 664, 1.44),
    new T.MeshStandardMaterial({ map: founders, roughness: 1 }),
    0,
    1.57,
    1.965,
  );
  portrait.castShadow = false;
  portrait.material.name = "founders";
  for (const s of [-1, 1]) {
    box(p, trim, 3.58 * s, 3.112, 1.56, 0.246, 0.16, 0.113).rotation.x = 0.36;
    box(
      p,
      mat(0xfff4de),
      3.58 * s,
      3.11,
      1.622,
      0.205,
      0.115,
      0.021,
    ).rotation.x = 0.36;
  }
}
function gate(p) {
  const iron = mat(0x1e1a1a, 0.35, 0.52),
    brass = mat(0xc39c45, 0.42, 0.33);
  const top = (x) => 1.63 + 0.42 * Math.cos(x * 1.25);
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.249,
      h = top(x);
    box(p, iron, x, h / 2, 3.65, 0.029, h, 0.039);
    cyl(p, brass, x, h + 0.066, 3.65, 0.006, 0.127, 0.044, 6);
    const scroll = mesh(
      p,
      new T.TorusGeometry(0.09, 0.009, 6, 18, 5.3),
      iron,
      x + 0.104,
      h - 0.16,
      3.65,
    );
    scroll.rotation.z = 1.9;
    if (i < 10)
      for (const dy of [0, -0.35]) {
        rod(
          p,
          dy ? brass : iron,
          [x, h + dy, 3.65],
          [x + 0.249, top(x + 0.249) + dy, 3.65],
          dy ? 0.021 : 0.032,
        );
      }
  }
  for (const s of [-1, 1]) {
    box(p, iron, 2.58 * s, 0.79, 3.65, 0.18, 1.58, 0.18);
    oval(p, brass, 2.58 * s, 1.71, 3.65, 0.11, 0.15, 0.11);
  }
}
function approach(p) {
  const step = mineral("#9e806f", 0.065),
    ivory = mat(0xd4d0c5);
  for (let n = 0; n < 4; n++) {
    const h = 0.46 - 0.11 * n;
    box(p, ivory, 0, h / 2, 2.31 + n * 0.29, 8.62 + 0.21 * n, h, 0.35);
    box(p, step, 0, h / 2, 4.81 + n * 0.31, 4.39 + n * 0.13, h, 0.33);
  }
  box(p, step, 0, 0.234, 3.97, 4.39, 0.468, 1.36);
  const board = texture(384, 580, (c) => {
    c.fillStyle = "#f5f4ee";
    c.fillRect(0, 0, 384, 580);
    c.fillStyle = "#2d88b7";
    c.textAlign = "center";
    c.font = "80px sans-serif";
    c.fillText("★", 192, 92);
    c.font = "bold 53px sans-serif";
    c.fillText("15 MAY", 192, 183);
    c.font = "bold 31px sans-serif";
    c.fillText("SYL • 1943", 192, 237);
    c.fillRect(14, 265, 356, 6);
    for (let n = 0; n < 13; n++) {
      c.font = "40px sans-serif";
      c.fillText(
        "★",
        50 + (n % 5) * 71 + (n > 9 ? 71 : 0),
        349 + Math.floor(n / 5) * 74,
      );
    }
  });
  const face = new T.MeshStandardMaterial({ map: board });
  for (const s of [-1, 1]) {
    const x = s * 2.62;
    box(p, ivory, x, 1.17, 2.02, 1.09, 1.62, 0.17);
    mesh(p, new T.PlaneGeometry(1.04, 1.58), face, x, 1.17, 2.113);
  }
}
export function syl(p, photo, cloth, flags, founders) {
  marbleBase(p, founders);
  letters(p);
  reader(p, photo);
  cyl(p, mat(0x38414e, 0.7, 0.35), 0.23, 7.14, -0.32, 0.023, 3.28);
  batch(p);
  const versions = ["plaza", "gate", "ceremony"].map((variant) => {
    const may = variant !== "gate";

    const g = group(p);
    box(g, mat(0xf5f3ef), 0, 5.125, 0, 5.92, 0.75, 2.74);
    if (may) box(g, mat(0x079ac4), 0, 5.125, 1.386, 5.94, 0.75, 0.04);
    const ink = mat(may ? 0xfffdf7 : 0x00afae, 0.12, 0.35);
    sign(g, may ? "15 MAY 1943" : "1943", may ? 4.12 : 2.27, ink);
    const granite = mat(variant === "plaza" ? 0x976f5a : 0xa6a8a5),
      red = mat(0xb70925);
    for (let i = 0; i < 6; i++) {
      const h = variant === "plaza" ? 0.47 + 0.047 * (6 - i) : 0.112 * (6 - i);
      box(g, granite, 0, h / 2, 2.05 + i * 0.26, 3.65 + i * 0.135, h, 0.27);
      if (variant === "ceremony")
        box(
          g,
          red,
          0,
          h / 2 + 0.005,
          2.068 + i * 0.26,
          3.43 + i * 0.135,
          h + 0.014,
          0.27,
        );
    }
    if (variant === "gate") gate(g);
    if (variant === "plaza") approach(g);
    batch(g);
    g.visible = variant === "plaza";
    return g;
  });
  p.userData.showVersion = (index) => {
    versions.forEach((v, i) => (v.visible = i === index));
  };
  const skyBlue = cloth.clone();
  skyBlue.emissive.set(0x3982a0);
  const flag = mesh(
    p,
    new T.PlaneGeometry(2, 1.2, 24, 8),
    skyBlue,
    0.23,
    8.44,
    -0.32,
  );
  flag.geometry.translate(1, 0, 0);
  flag.scale.set(-0.48, 0.52, 0.52);
  flags.push(flag);
}
