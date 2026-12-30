import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { exhibits } from "./data";
export const V = (...v) => new T.Vector3(...v);
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export const mat = (color, metalness = 0, roughness = 0.8) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
export const stone = mat(0xfff6df),
  rim = mat(0xdbc8aa),
  gold = mat(0xe9a63e, 0.35, 0.35),
  bronze = mat(0x534238, 0.5, 0.43),
  dark = mat(0x282624, 0.42, 0.46);
export function mesh(p, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m);
  p.add(o);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export const box = (p, m, x, y, z, w, h, d) =>
  mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (p, m, x, y, z, r, h, b = r, n = 48) =>
  mesh(p, new T.CylinderGeometry(r, b, h, n), m, x, y, z);
export function oval(p, m, x, y, z, a, b, c) {
  const o = mesh(p, new T.SphereGeometry(1, 16, 12), m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
export function rod(p, m, a, b, r, s = r, n = 12) {
  const start = V(...a),
    end = V(...b),
    dir = end.clone().sub(start);
  const o = cyl(p, m, ...start.lerp(end, 0.5).toArray(), s, dir.length(), r, n);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return o;
}
// Combine static parts per material, keeping each monument independently pickable.
export function batch(g) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    sets = new Map();
  g.traverse((o) => {
    if (!o.isMesh) return;
    // Preserve shared vertices on the dense, vertex-coloured portrait surfaces.
    const geo =
      o.geometry.index && !o.material.vertexColors
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
    if (!o.material.map) geo.deleteAttribute("uv");
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!sets.has(o.material)) sets.set(o.material, []);
    sets.get(o.material).push(geo);
    o.geometry.dispose();
  });
  g.clear();
  sets.forEach((parts, m) => mesh(g, mergeGeometries(parts), m));
}
export function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function star(p, x, y, z, r, m = gold) {
  const path = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      s = i % 2 ? r * 0.4 : r;
    path[i ? "lineTo" : "moveTo"](Math.sin(a) * s, Math.cos(a) * s);
  }
  mesh(
    p,
    new T.ExtrudeGeometry(path, {
      depth: 0.04,
      bevelSize: 0.012,
      bevelThickness: 0.01,
    }),
    m,
    x,
    y,
    z,
  );
}
export function plaque(p, i, y, z, w) {
  const map = texture(768, 220, (c, W, H) => {
    c.fillStyle = "#332f2b";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = c.fillStyle = "#ffdb8d";
    c.lineWidth = 5;
    c.strokeRect(12, 12, W - 24, H - 24);
    c.font = "bold 64px Georgia";
    c.textAlign = "center";
    c.fillText(
      exhibits[i][0].toUpperCase() + (i ? "" : " DAAHSOON"),
      384,
      132,
      700,
    );
  });
  box(p, gold, 0, y, z, w + 0.04, w * 0.29 + 0.04, 0.08);
  mesh(
    p,
    new T.PlaneGeometry(w, w * 0.29),
    new T.MeshStandardMaterial({ map }),
    0,
    y,
    z + 0.045,
  );
}
