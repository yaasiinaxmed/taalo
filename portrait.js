import * as T from "three";
import { mesh } from "./geometry";

// X/Y coordinates follow the supplied photographs. Z depth is reconstructed.
// Sample bronze colour only on the front. Side and back surfaces use patina.
export async function portraitSource(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, img.width, img.height);
  return (x, y) => {
    const i = 4 * (Math.round(x) + img.width * Math.round(y));
    return [data[i], data[i + 1], data[i + 2]];
  };
}

export function sculpt(g, sample, base, metal = 0.35) {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: metal,
    roughness: 0.37,
    side: T.DoubleSide,
  });
  const patina = new T.Color(base),
    tint = new T.Color();
  // Sections are [row, left edge, right edge, half-depth, forward offset].
  return function surface(sections, relief = () => 0, detail = 72) {
    const points = [],
      rgb = [],
      tri = [];
    const edges = new T.CatmullRomCurve3(
      sections.map(([y, l, r]) => new T.Vector3(l, y, r)),
      false,
      "catmullrom",
      0.36,
    );
    const depths = new T.CatmullRomCurve3(
      sections.map(([y, , , d, z = 0]) => new T.Vector3(d, y, z)),
      false,
      "catmullrom",
      0.36,
    );
    const rows = Math.ceil((sections.at(-1)[0] - sections[0][0]) * 1.35);
    for (let i = 0; i <= rows; i++) {
      const t = i / rows,
        { x: l, y, z: r } = edges.getPoint(t),
        { x: depth, z } = depths.getPoint(t);
      for (let j = 0; j < detail; j++) {
        const angle = (j * Math.PI * 2) / detail,
          s = Math.sin(angle),
          c = Math.cos(angle);
        const x = (l + r + s * (r - l)) / 2;
        const f = relief(x, y, angle, c);
        points.push(x + f * s, -y, z + (depth + f) * c);
        const [red, green, blue] = sample(
          x - s * Math.min(2, (r - l) * 0.17),
          y,
        );
        const valid =
          red !== undefined && blue < red * 1.5 + 19 && green < red * 1.45 + 12;
        const weight = valid ? T.MathUtils.smoothstep(c, 0.08, 0.63) : 0;
        tint
          .setRGB(red || 0, green || 0, blue || 0)
          .multiplyScalar(1 / 255)
          .convertSRGBToLinear();
        tint
          .lerp(patina, 1 - weight)
          .multiplyScalar(0.96 + 0.11 * Math.sin(3 * x + 7 * y));
        rgb.push(tint.r, tint.g, tint.b);
        const a = i * detail + j,
          b = i * detail + ((j + 1) % detail);
        if (i < rows) tri.push(a, a + detail, b, b, a + detail, b + detail);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    geo.setIndex(tri);
    geo.computeVertexNormals();
    mesh(g, geo, m);
  };
}
export function faceRelief(x, y, a, c) {
  if (c <= 0) return 0;
  const bump = (cx, cy, w, h) =>
    Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2));
  return (
    5 * bump(0, 2, 2.2, 6) +
    2 * bump(0, 5, 3, 2) +
    1.7 * bump(0, 10, 5, 1.2) +
    1.9 * bump(0, 14, 5, 3) +
    1.5 * bump(5, 5, 5, 4) +
    1.5 * bump(-5, 5, 5, 4) -
    1.8 * bump(5, 0, 4, 2) -
    1.8 * bump(-5, 0, 4, 2) +
    1.7 * bump(5, -4, 6, 2) +
    1.7 * bump(-5, -4, 6, 2)
  );
}
