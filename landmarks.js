import * as T from "three";
import { box, mesh, mat, texture, star, plaque } from "./geometry";

// Layer mineral grain at several scales so the stone reads from close up and across the plaza.
export function mineral(base, variation, draw = () => {}) {
  const map = texture(512, 1024, (c, w, h) => {
    let seed = 113;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (const size of [128, 64, 24, 6, 2, 1]) {
      const layer = document.createElement("canvas");
      layer.width = Math.ceil(w / size);
      layer.height = Math.ceil(h / size);
      const ctx = layer.getContext("2d"),
        pixels = ctx.createImageData(layer.width, layer.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const v = rand() * 255;
        pixels.data.set([v, v, v, 255], i);
      }
      ctx.putImageData(pixels, 0, 0);
      c.globalCompositeOperation = "overlay";
      c.globalAlpha = variation;
      c.drawImage(layer, 0, 0, w, h);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    draw(c, w, h);
  });
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.011,
    roughness: 0.88,
  });
}
function taper(p, m, y, h, bottom, top) {
  const geo = new T.BoxGeometry(1, h, 1);
  const a = geo.attributes.position;
  for (let j = 0; j < a.count; j++) {
    const w = a.getY(j) > 0 ? top : bottom;
    a.setX(j, a.getX(j) * w);
    a.setZ(j, a.getZ(j) * w);
  }
  geo.computeVertexNormals();
  mesh(p, geo, m, 0, y + h / 2, 0);
}
function tileWalk(p) {
  const tile = texture(256, 256, (c) => {
    c.fillStyle = "#eeeae4";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#9297a1";
    c.strokeRect(0, 0, 256, 256);
    c.translate(128, 128);
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6);
      c.fillStyle = i % 2 ? "#325394" : "#162f62";
      c.beginPath();
      c.moveTo(0, 54);
      c.quadraticCurveTo(-36, 74, 0, 116);
      c.quadraticCurveTo(36, 74, 0, 54);
      c.fill();
      c.fillStyle = "#efeee2";
      c.beginPath();
      c.arc(0, 79, 8, 0, 7);
      c.fill();
    }
    for (const [r, col] of [
      [57, "#244585"],
      [51, "#fffaf2"],
      [47, "#477eca"],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.fill();
    }
    c.fillStyle = "#f4f1e6";
    c.fillRect(-50, -2, 100, 4);
    c.fillRect(-2, -50, 4, 100);
  });
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.repeat.set(3, 17);
  const m = new T.MeshStandardMaterial({ map: tile });
  for (const s of [-1, 1])
    mesh(p, new T.PlaneGeometry(2.1, 11.9), m, 2.1 * s, 0.026, 9.1).rotation.x =
      -Math.PI / 2;
  const white = mat(0xd9d8d5);
  for (let i = 0; i < 17; i++)
    for (let j = -1; j <= 1; j++)
      box(p, white, j * 0.7, 0.018, 3.5 + i * 0.7, 0.693, 0.016, 0.693);
}
export const daljirkaHeight = 18.6;
export function daljirka(p) {
  const graphite = mineral("#545357", 0.118),
    edge = mineral("#a5a3a0", 0.105),
    steps = mineral("#cdcdca", 0.055);
  const shaft = mineral("#92908d", 0.166, (c, w, h) => {
    const rows = 33;
    for (let n = 0; n < rows; n++) {
      const y = (n * h) / rows;
      c.fillStyle = "#242226ab";
      c.fillRect(0, y, w, 2);
      c.fillStyle = "#efeee880";
      c.fillRect(0, y + 2, w, 1);
      c.strokeStyle = "#302f3077";
      c.lineWidth = 2;
      for (let j = 0; j < 5; j++) {
        const x = 56 + j * 99;
        c.beginPath();
        c.ellipse(x, y + 16, 24, 9, 0, 0, 7);
        c.stroke();
      }
      if (n >= 24 && n < 28) {
        c.fillStyle = "#3e3f4055";
        c.fillRect(0, y, w, h / rows);
        c.beginPath();
        for (let j = 0; j <= 24; j++)
          c.lineTo((j * w) / 24, y + (j % 2 ? 25 : 6));
        c.lineWidth = 5;
        c.stroke();
      }
    }
    for (const x of [8, 487]) {
      c.fillStyle = "#28282a75";
      c.fillRect(x, 0, 14, h);
    }
  });
  for (let n = 0; n < 3; n++)
    box(
      p,
      steps,
      0,
      0.061 + n * 0.12,
      0,
      6.45 - n * 1.05,
      0.12,
      6.45 - n * 1.05,
    );
  box(p, graphite, 0, 1.48, -0.17, 3.04, 2.24, 2.7);
  for (const s of [-1, 1]) {
    box(p, graphite, s * 1.137, 1.48, 1.35, 0.766, 2.24, 0.34);
    box(p, edge, s * 0.763, 1.39, 1.55, 0.104, 2.06, 0.14);
    box(p, edge, s * 1.17, 0.97, 1.526, 0.69, 0.025, 0.02);
  }
  box(p, graphite, 0, 2.495, 1.35, 1.54, 0.21, 0.34);
  box(p, edge, 0, 2.36, 1.55, 1.62, 0.1, 0.14);
  box(p, edge, 0, 0.55, 1.575, 1.66, 0.39, 0.26);
  box(p, mineral("#3893c8", 0.06), 0, 1.52, 1.31, 1.51, 1.69, 0.18);
  star(p, 0, 1.54, 1.412, 0.219, mat(0xfafafa));
  plaque(p, 0, 0.55, 1.71, 1.04);
  taper(p, edge, 2.6, 0.25, 2.65, 1.93);
  taper(p, shaft, 2.85, daljirkaHeight - 2.85, 1.8, 0.46);
  for (const x of [-2.94, 2.94])
    for (const z of [-2.94, 2.94]) {
      box(p, edge, x, 0.55, z, 0.34, 0.82, 0.34);
      box(p, graphite, x, 0.56, z + 0.175, 0.21, 0.56, 0.02);
      box(p, steps, x, 0.2, z, 0.48, 0.14, 0.48);
      box(p, graphite, x, 0.99, z, 0.42, 0.09, 0.42);
      box(
        p,
        new T.MeshStandardMaterial({
          color: 0xfffbee,
          emissive: 0xffd090,
          emissiveIntensity: 0.68,
        }),
        x,
        0.874,
        z + 0.176,
        0.21,
        0.082,
        0.02,
      );
    }
}
export { tileWalk };
