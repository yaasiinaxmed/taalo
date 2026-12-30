import { presidency } from "./presidency";
import { entrance, neighborhood } from "./museum";
import { tileWalk } from "./landmarks";
import * as T from "three";
import {
  V,
  mesh,
  mat,
  group,
  box,
  rod,
  cyl,
  oval,
  stone,
  rim,
  gold,
  batch,
  texture,
} from "./geometry";
let seed = 723;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bark = mat(0x886043),
  leaf = [0x396522, 0x668426, 0x224e29, 0x849737].map((c) => {
    let m = mat(c);
    m.side = T.DoubleSide;
    return m;
  });
function palm(p, x, z, h) {
  const g = group(p, x, 0, z),
    lean = random() * 1.8 - 0.9;
  for (let i = 0; i < 23; i++)
    rod(
      g,
      bark,
      [(lean * i) / 23, (h * i) / 23, 0],
      [(lean * (i + 1)) / 23, (h * (i + 1)) / 23, 0],
      0.24 - i * 0.004,
      0.21 - i * 0.004,
      9,
    );
  const crown = group(g, lean, h, 0);
  for (let i = 0; i < 21; i++) {
    const f = group(crown),
      l = 2.7 + random() * 1.4,
      rise = 0.7 + (i % 4) * 0.91;
    f.rotation.y = i * 2.4;
    const point = (t) => V(t * l, rise * t - 3.05 * t * t, 0);
    const arr = [];
    for (let j = 0; j < 32; j++) {
      const t = j / 32,
        a = point(t),
        b = point(t + 0.032);
      for (const s of [-1, 1]) {
        const width =
          (0.46 + random() * 0.25) * Math.sin(Math.PI * (t * 0.87 + 0.09));
        const end = point(t + 0.14);
        end.z = s * width;
        end.y -= width * (0.36 + random() * 0.52);
        arr.push(
          ...a.toArray(),
          ...b.toArray(),
          ...end.toArray(),
          ...end.toArray(),
          ...b.toArray(),
          ...end.add(V(0.075, -0.05, 0)).toArray(),
        );
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    mesh(f, geo, leaf[i % 4]);
  }
}
function arcade(p, x, z, angle) {
  const g = group(p, x, 0, z);
  g.rotation.y = angle;
  const shape = new T.Shape();
  shape.moveTo(-1.8, 0);
  shape.lineTo(-1.8, 4.8);
  shape.lineTo(1.8, 4.8);
  shape.lineTo(1.8, 0);
  shape.lineTo(1.39, 0);
  shape.absarc(0, 2, 1.39, 0, Math.PI, false);
  shape.lineTo(-1.39, 0);
  for (let i = -3; i <= 3; i++) {
    mesh(
      g,
      new T.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: false }),
      stone,
      i * 3.6,
    );
    box(g, rim, i * 3.6, 4.55, 0.6, 3.6, 0.15, 1.36);
    box(g, stone, i * 3.6, 4.8, 0.6, 3.6, 0.23, 1.58);
    box(g, stone, i * 3.6, 5.1, 0.6, 3.6, 0.5, 1);
  }
  box(g, stone, 0, 4, -4, 25, 8, 3);
  for (let i = -5; i <= 5; i++)
    box(g, matWindow, i * 2, 6.34, -2.46, 0.86, 1.82, 0.15);
  oval(g, stone, 0, 7.8, -4, 3.7, 3, 3.7);
  cyl(g, gold, 0, 11, -4, 0.06, 1.4);
}
const matWindow = mat(0x346478);
export function plaza(scene, scenery) {
  // Batch each perimeter feature separately so only the objects between
  // the camera and an exhibit disappear during close-up orbits.
  function register(object) {
    batch(object);
    const bounds = new T.Box3()
      .setFromObject(object, true)
      .expandByScalar(1.35);
    scenery.push({ object, bounds });
  }
  tileWalk(scene);
  const floor = texture(1536, 1536, (c, w) => {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const k = Math.floor(214 + random() * 22);
        c.fillStyle = "rgb(" + [k, k - 5, k - 15] + ")";
        c.fillRect(i * 192, j * 192, 192, 192);
        c.strokeStyle = "#ac9e87";
        c.lineWidth = 1.7;
        c.strokeRect(i * 192, j * 192, 192, 192);
      }
    for (let i = 0; i < 125000; i++) {
      c.fillStyle = random() < 0.5 ? "#fff2" : "#8159390d";
      c.fillRect(random() * w, random() * w, random() * 6, 2);
    }
  });
  floor.wrapS = floor.wrapT = T.RepeatWrapping;
  floor.repeat.set(6, 6);
  const ground = mesh(
    scene,
    new T.CircleGeometry(34, 144),
    new T.MeshStandardMaterial({ map: floor, roughness: 0.65 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;
  const g = group(scene);
  for (const [r, d, m] of [
    [4.4, 0.1, rim],
    [5.3, 0.12, gold],
    [5.5, 0.32, rim],
    [8, 0.11, rim],
    [8.3, 0.055, gold],
    [15, 0.5, rim],
    [21, 0.3, rim],
    [31, 0.6, stone],
  ]) {
    mesh(g, new T.RingGeometry(r, r + d, 180), m, 0, 0.012, 0).rotation.x =
      -Math.PI / 2;
  }
  seed = 723;
  for (const s of [-1, 1]) {
    for (const [x, z, rotation] of [
      [26, -21, -s * 0.53],
      [29, 9, -s * 1.58],
    ]) {
      const building = group(scene);
      arcade(building, s * x, z, rotation);
      register(building);
    }
    for (const [a, z, h] of [
      [s < 0 ? 26 : 19, -24, 13],
      [32, -12, 10],
      [26, 22, 14],
    ]) {
      const x = s * a,
        tower = group(scene);
      cyl(tower, stone, x, h / 2, z, 0.85, h, 1.4, 8);
      for (const y of [h - 3, h - 0.5])
        cyl(tower, stone, x, y, z, 1.39, 0.5, 1.1);
      cyl(tower, stone, x, h + 1, z, 0.57, 2);
      oval(tower, stone, x, h + 2, z, 0.6, 0.95, 0.6);
      cyl(tower, gold, x, h + 3, z, 0.05, 1);
      register(tower);
    }
    for (const [x, z, h] of [
      [27, -4, 8.6],
      [25, -12, 7.1],
      [17, -21, 6.6],
      [10, -25, 5.6],
      [26, 6, 8],
      [25.4, 14.2, 7],
      [6.5, 27.4, 6],
      [20.7, 20.7, 6],
    ]) {
      // The outer palm ring leaves the pedestrian routes open.
      const tree = group(scene);
      palm(tree, x * s, z, h + random());
      cyl(tree, stone, x * s, 0.27, z, 1.68, 0.54, 1.56);
      cyl(tree, leaf[0], x * s, 0.56, z, 1.51, 0.13);
      for (let n = 0; n < 28; n++) {
        const a = n * 2.4;
        oval(
          tree,
          leaf[n % 4],
          x * s + Math.cos(a) * 1.17,
          0.69 + random() * 0.22,
          z + Math.sin(a) * 1.17,
          0.38,
          0.26,
          0.36,
        );
      }
      register(tree);
    }
  }
  for (let i = 0; i < 100; i++) {
    if (i < 3 || i > 97) continue;
    const a = (i * Math.PI) / 50;
    cyl(g, stone, 31 * Math.sin(a), 0.49, 31 * Math.cos(a), 0.17, 0.98);
  }
  cyl(g, stone, 0, 0.1, 0, 31.3, 0.18, 31.3, 128).position.y = -0.1;
  mesh(
    g,
    new T.TorusGeometry(31, 0.12, 8, 160, Math.PI * 2 - 0.32),
    stone,
    0,
    0.97,
    0,
  ).rotation.set(Math.PI / 2, 0, Math.PI / 2 + 0.16);
  batch(g);
  const entranceLight = entrance(scene, register);
  neighborhood(scene, register, palm);
  const { residence, villaGate, illuminate } = presidency(scene, register);
  const sky = mesh(
    scene,
    new T.SphereGeometry(505, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { sunset: { value: 0 } },
      vertexShader:
        "varying float y; void main(){y=position.y/505.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying float y;uniform float sunset;void main(){
 float f=smoothstep(-.06,.43,y);
 vec3 day=mix(vec3(.82,.94,1.),vec3(.09,.55,.94),pow(f,.53));
 vec3 night=mix(vec3(1.,.53,.32),vec3(.065,.09,.26),pow(f,.46));
 gl_FragColor=vec4(mix(day,night,sunset),1.);
 }`,
    }),
  );
  sky.castShadow = false;
  const clouds = [];
  for (let j = 0; j < 3; j++) {
    const map = texture(1024, 320, (c) => {
      for (let i = 0; i < 730; i++) {
        const x = 80 + random() * 860,
          k = (x - 80) / 860;
        const y =
            225 -
            random() *
              (75 + 53 * Math.sin(k * 17 + j) + 22 * Math.sin(k * 42)) *
              Math.sin(k * Math.PI),
          r = 8 + random() ** 3 * 49;
        const gr = c.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "#ffffff45");
        gr.addColorStop(1, "#ffffff00");
        c.fillStyle = gr;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
    });
    const m = new T.SpriteMaterial({
      map,
      opacity: 0.66,
      fog: false,
      depthWrite: false,
    });
    clouds.push(m);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + j * 0.38 + 0.14,
        o = new T.Sprite(m);
      o.position.set(Math.sin(a) * 84, 9 + random() * 16, -Math.cos(a) * 84);
      o.scale.set(22 + random() * 25, 8 + random() * 6, 1);
      scene.add(o);
    }
  }
  const setSky = (night, aerial, atVillaGate) => {
    illuminate(night, atVillaGate);
    entranceLight(night);
    sky.material.uniforms.sunset.value = +night;
    clouds.forEach((m) => (m.opacity = aerial ? 0 : night ? 0.16 : 0.66));
  };
  return { residence, villaGate, setSky };
}
