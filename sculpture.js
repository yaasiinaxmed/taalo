import { dhagaxtuur } from "./dhagaxtuur";
import { axmed } from "./axmed";
import { sayidka } from "./sayidka";
import { syl } from "./syl";
import * as T from "three";
import { cyl, oval, mesh, batch, texture, stone, gold } from "./geometry";
import { xaawo } from "./xaawo-pedestal";
import { daljirka } from "./landmarks";
export const flags = [];
export const cloth = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  map: texture(512, 320, (c) => {
    c.fillStyle = "#1387eb";
    c.fillRect(0, 0, 512, 320);
    c.fillStyle = "white";
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      let a = (Math.PI * i) / 5,
        r = i % 2 ? 34 : 88;
      c.lineTo(256 + Math.sin(a) * r, 160 - Math.cos(a) * r);
    }
    c.fill();
  }),
});
function obelisk(p) {
  daljirka(p);
  for (const x of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const a = x * (i ? 5.45 : 3.66),
        z = i ? -4.8 : -3.6,
        h = i ? 5.45 : 6.45;
      cyl(p, stone, a, 0.28, z, 0.38, 0.56, 0.48);
      cyl(p, gold, a, h / 2, z, 0.035, h, 0.06, 12);
      oval(p, gold, a, h, z, 0.09, 0.12, 0.09);
    }
  batch(p);
  for (const x of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const o = mesh(
        p,
        new T.PlaneGeometry(2, 1.2, 24, 8),
        cloth,
        x * (i ? 5.45 : 3.66),
        i ? 4.69 : 5.69,
        i ? -4.8 : -3.6,
      );
      o.geometry.translate(1, 0, 0);
      o.scale.x = x;
      flags.push(o);
    }
}
export function wave(t) {
  flags.forEach((o, i) => {
    const a = o.geometry.attributes.position;
    for (let j = 0; j < a.count; j++) {
      const x = a.getX(j),
        phase = x * 4 - t * 3 + i * 2;
      a.setZ(
        j,
        x *
          (0.16 * Math.sin(phase) +
            0.07 * Math.sin(phase * 1.6 + (j % 25) * 0.03)),
      );
      a.setY(
        j,
        0.6 - Math.floor(j / 25) * 0.15 + x * (0.045 * Math.sin(phase) - 0.06),
      );
    }
    a.needsUpdate = true;
    o.geometry.computeVertexNormals();
  });
}
export function monument(p, i, photo, founders, facade) {
  if (i === 4) return axmed(p, photo);
  if (i === 1) return sayidka(p, photo, facade);
  if (i === 5) return syl(p, photo, cloth, flags, founders);
  if (!i) return obelisk(p);
  if (i === 2) {
    xaawo(p, photo);
    return batch(p);
  }
  if (i === 3) return dhagaxtuur(p, photo);
}
// Optional GLB slots, indexed in the same order as exhibits. Origin at ground level, units in metres.
export const scans = [null, null, null, null, null, null];
export async function loadScan(p, url) {
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const { scene } = await new GLTFLoader().loadAsync(url);
  scene.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  p.clear();
  p.add(scene);
}
