import { residenceZ, villaGateZ, streetZ } from "./district";
import { daljirkaHeight } from "./landmarks";
import { gateZ, museumNames } from "./museum";
import { xaawoHeight } from "./xaawo";
import { figureCenter, dhagaxtuurHeight } from "./dhagaxtuur";
import { portraitSource } from "./portrait";
import "@fontsource-variable/manrope";
import "./style.css";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  createElement,
  Sun,
  Moon,
  Maximize,
  Minimize,
  Plus,
  Minus,
  LayoutGrid,
  DoorOpen,
  Landmark,
  Route,
  Mouse,
  MapPin,
  X,
  ExternalLink,
  Images,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from "lucide";
import { exhibits, heritage } from "./data";
import { V, group } from "./geometry";
import { monument, scans, loadScan, wave } from "./sculpture";
import { plaza } from "./plaza";
const $ = (s) => document.querySelector(s),
  drawer = $("aside"),
  icon = (name, size = 20) =>
    createElement(name, { width: size, height: size, "stroke-width": 2 })
      .outerHTML;
let en = false,
  night = false,
  selected = -1,
  slide = 0,
  axmedDetail = false,
  flight = null;
const tr = (so, english) => (en ? english : so);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
const canvas = renderer.domElement;
$("#scene").append(canvas);
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(42, 1, 0.12, 660);
const control = new OrbitControls(camera, canvas);
control.enableDamping = true;
control.dampingFactor = 0.08;
control.enablePan = false;
control.minDistance = 4;
control.maxDistance = 108;
control.maxPolarAngle = 1.575;
control.minPolarAngle = 0.2;
control.addEventListener("start", () => (flight = null));
const hemi = new T.HemisphereLight(0xfffaff, 0xe3d3c2, 1.68);
const sun = new T.DirectionalLight(0xfff2dc, 2.2);
sun.position.set(-14, 22, 12);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -32,
  right: 32,
  top: 32,
  bottom: -32,
  near: 0.1,
  far: 85,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00025;
sun.shadow.normalBias = 0.027;
scene.add(hemi, sun, sun.target);
// Keep the five outer exhibits about 21 m from the obelisk. Their approaches
// face the open centre, clear of the flags and the central tiled walk.
const coords = [
  [0, 0, 0],
  [-19.6, -8.6, 0.64],
  [19.6, -8.6, -0.68],
  [16.2, 12.8, -1.012],
  [-16.2, 12.8, 1.02],
  [0, -23, 0],
];
const dhagViews = [
  "square",
  "figure",
  "column",
  "wall",
  "night",
  "ceremony",
  "carpet",
];
let previousLight = null;
// Local azimuth, target height, framing height, camera slope and forward offset.
const xaawoAngles = {
  garden: [0.028, 3.34, 8.59, -0.065, 0.85],
  base: [1.413, 1.44, 6.58, -0.275, -0.68],
  stairs: [2.97, 1.46, 6.87, -0.397, -0.61],
  reverse: [-1.84, 1.59, 6.46, -0.275, -0.755],
  ramp: [0.12, 1.58, 6.36, -0.353, -0.3],
  plaza: [0, 2.15, 10.4, -0.205, 3.65],
  street: [-1.5, 3.82, 7.86, -0.03, -0.72],
  profile: [-1.33, 5.19, 5.89, 0.232],
  archive: [1.28, 3.78, 7.89, 0.084, -0.57],
  front: [0, 7.36, 2.07, 0.374],
  side: [0.978, 6.74, 3.31, 0.462],
  back: [2.18, 6.955, 1.65, 0.415],
  detail: [-0.095, 6.98, 3.21, 0.251],
  face: [0, 7.562, 0.406, -0.118],
  poster: [0.68, 6.79, 3.41, 0.18],
};
// Camera-only angles show an existing site photograph in the gallery.
const pedestalPhotos = {
  base: "archive",
  stairs: "street",
  reverse: "street",
  ramp: "garden",
};
const xaawoViews = Object.keys(xaawoAngles).filter(
  (key) => !Object.hasOwn(pedestalPhotos, key),
);
let xaawoCamera;
const references = [
  ["/daljirka-path.png", "/daljirka-front.png", "/daljirka.webp"],
  [
    "/sayidka-front.png",
    "/sayidka-plaza.png",
    "/sayidka-rider.png",
    "/sayidka.jpeg",
  ],
  xaawoViews.map((view) => `/xaawo-${view}.png`),
  dhagViews.map((name) => `/dhagaxtuur-${name}.png`),
  ["/axmed-rider.png", "/axmed-plaza.png"],
  ["/syl-plaza.png", "/syl-founders.png", "/syl-1943.png", "/syl-may.png"],
];
const heights = [
  daljirkaHeight,
  8.32,
  xaawoHeight,
  dhagaxtuurHeight,
  8.9,
  8.78,
];
const models = [],
  labels = [],
  lights = [],
  thumbs = [];
renderer.setSize(260, 240);
const fill = new T.DirectionalLight(0xeaf6ff, 0);
fill.position.set(7, 6, -10);
scene.add(fill);
let setSky, residence, villaGate;
const scenery = [];
const overviewBounds = [];
async function start() {
  const [
    xaawoPhoto,
    sylPhoto,
    founders,
    sayidPhoto,
    facade,
    axmedPhoto,
    dhagPhoto,
  ] = await Promise.all([
    Promise.all(
      ["front", "side", "back", "detail", "face"].map(async (key) => [
        key,
        await portraitSource(`/xaawo-${key}.png`),
      ]),
    ).then(Object.fromEntries),
    portraitSource(references[5][2]),
    new T.TextureLoader().loadAsync(references[5][1]),
    portraitSource(references[1][2]),
    new T.TextureLoader().loadAsync(references[1][0]),
    portraitSource(references[4][0]),
    portraitSource(references[3][1]),
  ]);
  facade.colorSpace = T.SRGBColorSpace;
  founders.colorSpace = T.SRGBColorSpace;
  founders.anisotropy = 8;
  const samples = [
    null,
    sayidPhoto,
    xaawoPhoto,
    dhagPhoto,
    axmedPhoto,
    sylPhoto,
  ];
  for (const [i, [x, z, a]] of coords.entries()) {
    const p = group(scene, x, 0, z);
    monument(p, i, samples[i], founders, facade);
    p.rotation.y = a;
    models.push(p);
    overviewBounds.push(new T.Box3().setFromObject(p, true));
    if (scans[i])
      loadScan(p, scans[i])
        .then(() => (renderer.shadowMap.needsUpdate = true))
        .catch(console.error);
    const lamp = new T.PointLight(0xff983e, 0, 14);
    lamp.position.set(x + Math.sin(a) * 3, 1.8, z + Math.cos(a) * 3);
    lights.push(lamp);
    scene.add(lamp);
    const label = document.createElement("button");
    label.className = "label";
    label.onclick = () => focus(i);
    $("#labels").append(label);
    labels.push(label);
    const photos = [...references[i]];
    for (const angle of [a + (i === 2 ? 0.74 : 0.14), a + 0.94, a - 0.82]) {
      const h = heights[i],
        d = h * (i === 1 ? 2.04 : 1.53);
      camera.aspect = 260 / 240;
      camera.updateProjectionMatrix();
      camera.position.set(
        x + d * Math.sin(angle),
        h * 0.71,
        z + d * Math.cos(angle),
      );
      camera.lookAt(x, h * 0.5, z);
      models.forEach((o) => (o.visible = o === p));
      renderer.render(scene, camera);
      photos.push(canvas.toDataURL());
    }
    thumbs.push(photos);
    const btn = document.createElement("button");
    btn.innerHTML =
      '<img alt="" src="' +
      photos[references[i].length] +
      '"><span>' +
      exhibits[i][0] +
      "</span>";
    btn.onclick = () => focus(i);
    $("nav").append(btn);
  }
  models.forEach((o) => (o.visible = true));
  ({ setSky, residence, villaGate } = plaza(scene, scenery));
  renderer.shadowMap.needsUpdate = true;
  scene.fog = new T.FogExp2(0xfff8ec, 0.012);
  window.onresize = resize;
  resize();
  requestAnimationFrame(animate);
}
function lighting() {
  models[3].userData.setExhibit(
    selected === 3 ? dhagViews[slide] : null,
    night,
  );
  setSky(night, selected <= -3, selected === -5);
  scene.fog.color.set(night ? 0xdf8a74 : 0xfff8ec);
  hemi.color.set(night ? 0x7088db : 0xfffaff);
  hemi.intensity = night ? 0.58 : 1.68;
  sun.color.set(night ? 0xff8746 : 0xfff2dc);
  sun.intensity = night ? 0.82 : 2.2;
  lights.forEach((o, i) => (o.intensity = night ? (i === 3 ? 16 : 44) : 0));
}
const mobile = () => innerWidth < 720;
const compactLabels = matchMedia("(max-width: 1120px), (max-height: 740px)");
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = Math.max(42, Math.min(63, 58 / camera.aspect));
  camera.updateProjectionMatrix();
  focus(selected, true, slide, axmedDetail, xaawoCamera);
}
// Keep OrbitControls centred on the exhibit while reserving space for the drawer.
const shift = new T.Vector2();
function frame(v) {
  shift.copy(v);
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    v.x,
    v.y,
    innerWidth,
    innerHeight,
  );
}
function move(pos, target, instant, offset = shift.clone()) {
  control.update();
  const endShift =
    selected < 0
      ? offset
      : mobile()
        ? new T.Vector2(0, innerHeight * (selected === 0 ? 0.19 : 0.225))
        : new T.Vector2(Math.min(innerWidth * 0.23, 201), 0);
  flight = {
    initial: shift.clone(),
    endShift,
    from: camera.position.clone(),
    start: control.target.clone(),
    pos,
    target,
    time: performance.now(),
  };
  if (instant) {
    frame(endShift);
    camera.position.copy(pos);
    control.target.copy(target);
    flight = null;
    control.update();
  }
}
// Fit the projected exhibit bounds between the header and navigation. Reserve
// a separate margin at each summit for its clickable name.
function overview(instant) {
  const target = V(0, 3, 0);
  // A slight diagonal keeps the SYL monument clear of the taller central spire.
  const yaw = 0.42,
    right = Math.cos(yaw),
    side = Math.sin(yaw);
  const elevation = camera.aspect < 0.95 ? 1.04 : 0.806;
  const sin = Math.sin(elevation),
    cos = Math.cos(elevation);
  const focal = innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const small = compactLabels.matches;
  const top =
    Math.max(
      ...Array.from(
        document.querySelectorAll("header > *"),
        (el) => el.getBoundingClientRect().bottom,
      ),
    ) + 9;
  const bottom = $("footer").getBoundingClientRect().top - 5;
  const points = [];
  overviewBounds.forEach(({ min, max }, i) => {
    for (const x of [min.x, max.x])
      for (const z of [min.z, max.z]) points.push([x, 0, z, 0]);
    points.push([
      coords[i][0],
      heights[i] + 0.15,
      coords[i][1],
      small ? 43 : 63,
    ]);
  });
  for (const point of points) {
    const [x, , z] = point;
    point[0] = right * x - side * z;
    point[2] = side * x + right * z;
  }
  let low = 28,
    high = 180,
    shiftY = 0;
  for (let step = 0; step < 16; step++) {
    const distance = (low + high) / 2;
    let minY = Infinity,
      maxY = -Infinity,
      wide = false;
    for (const [x, y, z, pad] of points) {
      const scale = focal / (distance - z * cos - (y - target.y) * sin);
      const sy = innerHeight / 2 - (cos * (y - target.y) - sin * z) * scale;
      minY = Math.min(minY, sy - pad);
      maxY = Math.max(maxY, sy);
      if (Math.abs(x) * scale > innerWidth / 2 - (mobile() ? 10 : 55))
        wide = true;
    }
    if (wide || maxY - minY > bottom - top) low = distance;
    else {
      high = distance;
      shiftY = (minY + maxY - top - bottom) / 2;
    }
  }
  control.maxDistance = Math.max(108, high * 1.12);
  move(
    V(side * cos * high, target.y + sin * high, right * cos * high),
    target,
    instant,
    new T.Vector2(0, shiftY),
  );
}
function focus(
  i,
  instant = false,
  photoIndex = 0,
  detail = false,
  cameraKey = xaawoViews[photoIndex],
) {
  const continuingXaawo = selected === 2 && i === 2;
  axmedDetail = i === 4 && detail;
  models[4].userData.upright(i === 4 && photoIndex === 1);
  slide = photoIndex;
  const view = i === 3 ? dhagViews[slide] : null;
  if (view === "night" && previousLight === null) {
    previousLight = night;
    night = true;
  } else if (view !== "night" && previousLight !== null) {
    night = previousLight;
    previousLight = null;
  }
  const rider = i === 1 && slide === 2;
  const xaawo = i === 2 && cameraKey;
  xaawoCamera = xaawo;
  const portrait = i === 5 && slide === 1;
  models[5].userData.showVersion(
    i === 5 && slide === 2 ? 1 : i === 5 && slide === 3 ? 2 : 0,
  );
  control.minDistance = xaawo ? 0.41 : i === 3 ? 1.04 : portrait ? 2.2 : 4;
  renderer.shadowMap.needsUpdate = true;
  control.maxPolarAngle = xaawo
    ? 2.19
    : rider || axmedDetail || i === 3
      ? 1.98
      : i === 5 || i === 1 || i === 0 || i === -2 || i <= -4
        ? 1.76
        : 1.575;
  // Reuse the plaza shadow map for each separate destination.
  const shadowZ =
    i === -4 ? residenceZ + 6 : i === -5 ? villaGateZ : i === -2 ? gateZ : 0;
  sun.target.position.z = shadowZ;
  sun.position.z = shadowZ + 12;
  selected = i;
  lighting();
  renderUI();
  if (i <= -2) {
    const focal = Math.tan((camera.fov * Math.PI) / 360);
    const fit = (height, width) =>
      Math.max(height / focal, width / (camera.aspect * focal));
    let target,
      distance,
      direction = V(0, -0.068, 1);
    if (i === -4) {
      target = V(0, 7.28, residenceZ + 9.35);
      distance = fit(14.4, 21.6) + 1.65;
      direction = V(mobile() ? 0 : 0.065, -Math.min(0.084, 4 / distance), 1);
    } else if (i === -5) {
      target = V(0, 7.65, villaGateZ);
      distance = fit(13.16, 11.9) + 1.5;
    } else if (i === -3) {
      target = V(0, 1, streetZ + 1);
      const portrait = camera.aspect < 1.15;
      distance = portrait
        ? Math.max(95 / focal, 43 / (camera.aspect * focal))
        : Math.max(72 / focal, 104 / (camera.aspect * focal));
      direction = portrait ? V(0.065, 0.85, 0.51) : V(-0.75, 0.64, 0.185);
    } else {
      target = V(0, 6.22, gateZ);
      distance = Math.max(10.6 / focal, 10.9 / (camera.aspect * focal) + 1.7);
    }
    control.maxDistance = Math.max(128, distance + 3);
    move(
      target.clone().addScaledVector(direction.normalize(), distance),
      target,
      instant,
      new T.Vector2(0, innerHeight * (i === -4 ? 0.023 : 0.05)),
    );
    return;
  }
  if (i < 0) {
    overview(instant);
    return;
  }
  control.maxDistance = 128;
  if (xaawo) {
    const [x, z, base] = coords[2];
    const [angle, y, height, tilt, offset = 0] = xaawoAngles[xaawo];
    const fov = Math.tan((camera.fov * Math.PI) / 360);
    const usableWidth = mobile()
      ? innerWidth
      : innerWidth - Math.min(innerWidth * 0.46, 402);
    const distance = Math.max(
      (height * (mobile() ? 3.64 : 2.14) * Math.tan(0.367)) / fov,
      pedestalPhotos[xaawo]
        ? (4.98 * innerHeight) / (usableWidth * fov) + 2.5
        : 0,
    );
    const target = V(
      x + offset * Math.sin(base),
      y,
      z + offset * Math.cos(base),
    );
    if (xaawo === "face")
      target.add(V(0.022 * Math.cos(base), 0, -0.022 * Math.sin(base)));
    const az = base + angle;
    move(
      target
        .clone()
        .add(
          V(Math.sin(az) * distance, -distance * tilt, Math.cos(az) * distance),
        ),
      target,
      instant,
    );
    if (continuingXaawo && flight) {
      const start = new T.Spherical().setFromVector3(
        flight.from.clone().sub(flight.start),
      );
      const end = new T.Spherical().setFromVector3(
        flight.pos.clone().sub(flight.target),
      );
      const delta = end.theta - start.theta;
      flight.orbit = {
        start,
        end,
        turn: Math.atan2(Math.sin(delta), Math.cos(delta)),
      };
    }
    return;
  }
  if (i === 3) {
    const [x, z, a] = coords[i];
    const figure = view === "figure",
      upper = view === "column";
    const height = figure ? 1.635 : upper ? 3.25 : heights[i];
    const showApproach = ["ceremony", "night", "carpet", "wall"].includes(view);
    const target = V(
      x,
      figure
        ? figureCenter
        : upper
          ? 10.5
          : showApproach && !mobile()
            ? 4.68
            : 5.56,
      z,
    );
    const offset = {
      square: -0.206,
      figure: -0.243,
      column: -0.38,
      wall: 0.26,
      night: -0.23,
      carpet: 0.209,
      ceremony: -0.175,
    };
    const angle = a + (offset[view] ?? 0.1);
    const d =
      (height * (mobile() ? 3.67 : 2.29) * Math.tan(0.367)) /
      Math.tan((camera.fov * Math.PI) / 360);
    const dy = figure
      ? -0.065
      : upper
        ? -1.52
        : view === "wall"
          ? -3.65
          : -2.72;
    move(
      target.clone().add(V(d * Math.sin(angle), dy, d * Math.cos(angle))),
      target,
      instant,
    );
    return;
  }
  if (i === 4) {
    const [x, z, a] = coords[i];
    const angle = a + (slide === 1 ? -0.44 : axmedDetail ? 0.006 : -0.235);
    const height = axmedDetail ? 3.07 : heights[i];
    const distance =
      (height * (mobile() ? 3.67 : 2.26) * Math.tan(0.367)) /
      Math.tan((camera.fov * Math.PI) / 360);
    const target = V(x, axmedDetail ? 7.415 : 4.36, z);
    move(
      target
        .clone()
        .add(
          V(
            Math.sin(angle) * distance,
            axmedDetail ? -0.55 : 1.22,
            Math.cos(angle) * distance,
          ),
        ),
      target,
      instant,
    );
    return;
  }
  const [x, z, a] = coords[i],
    h = rider ? 2.19 : portrait ? 1.81 : heights[i],
    angle =
      a +
      (i === 1
        ? rider
          ? -0.161
          : slide === 1
            ? 0.15
            : 0
        : i === 0
          ? -0.136
          : [2, 5].includes(i)
            ? 0.02
            : 0.31);
  let d =
    (h * (mobile() ? 3.67 : 2.26) * Math.tan(0.367)) /
    Math.tan((camera.fov * Math.PI) / 360);
  if (i === 0 && mobile())
    d = Math.max(
      d * 1.13,
      (h * innerHeight) /
        (2 *
          Math.tan((camera.fov * Math.PI) / 360) *
          Math.max(110, innerHeight * 0.62 - 230)),
    );
  if (i === 1) {
    const usableWidth = mobile()
      ? innerWidth
      : innerWidth - Math.min(innerWidth * 0.46, 402);
    const halfFov = Math.tan((camera.fov * Math.PI) / 360);
    d = Math.max(
      d,
      ((rider ? 1.31 : 7.34) * innerHeight) / (usableWidth * halfFov) +
        (rider ? 0.2 : 1),
    );
  }
  const target = V(x, rider ? 7.37 : portrait ? 1.57 : h * 0.49, z);
  if (portrait) target.add(V(1.965 * Math.sin(a), 0, 1.965 * Math.cos(a)));
  move(
    target
      .clone()
      .add(
        V(
          d * Math.sin(angle),
          rider
            ? -d * 0.176
            : i === 1
              ? -1.45
              : portrait
                ? 0.04
                : i === 0
                  ? -h * 0.18
                  : i === 5
                    ? -h * 0.26
                    : h * 0.16,
          d * Math.cos(angle),
        ),
      ),
    target,
    instant,
  );
}
function renderUI() {
  document.documentElement.lang = en ? "en" : "so";
  $("#so").classList.toggle("active", !en);
  $("#en").classList.toggle("active", en);
  for (const [id, sym, name] of [
    [
      "light",
      night ? Sun : Moon,
      night ? tr("Maalin", "Daylight") : tr("Fiid", "Sunset"),
    ],
    [
      "full",
      document.fullscreenElement ? Minimize : Maximize,
      tr("Shaashad buuxda", "Full screen"),
    ],
    ["entrance", DoorOpen, tr("Albaabka", "Entrance")],
    [
      "villa",
      selected === -4 ? DoorOpen : selected === -5 ? Route : Landmark,
      selected === -4
        ? tr("Iridda Villa", "Villa gate")
        : selected === -5
          ? tr("Waddada", "Street")
          : "Villa Somalia",
    ],
    ["home", LayoutGrid, tr("Dhammaan", "View all")],
    ["plus", Plus, tr("Soo dhawee", "Zoom in")],
    ["minus", Minus, tr("Fogee", "Zoom out")],
  ]) {
    const b = $("#" + id);
    b.innerHTML =
      icon(sym) + (["home", "entrance", "villa"].includes(id) ? name : "");
    b.title = name;
    b.setAttribute("aria-label", name);
  }
  $("#entrance").title = museumNames[Number(en)];
  $("#hint").innerHTML =
    icon(mobile() ? MoveHorizontal : Mouse, 17) +
    tr("Jiid si aad u wareegto", "Drag to orbit") +
    "<i></i>" +
    (selected === -4
      ? "Villa Somalia"
      : selected === -5
        ? tr("Taabo iridda si aad u gasho", "Tap the gate to enter")
        : selected === -3
          ? tr("Taabo Villa Somalia", "Select Villa Somalia")
          : selected === -2
            ? tr(
                "Taabo albaabka si aad u gasho",
                "Tap the entrance to go inside",
              )
            : tr("Taabo taallo", "Select a monument"));
  labels.forEach((b, i) => {
    b.innerHTML =
      icon(MapPin, 16) +
      (i || innerHeight <= 620 ? exhibits[i][0] : exhibits[i][1]);
    const btn = $("nav").children[i];
    btn.classList.toggle("chosen", selected === i);
    btn.setAttribute("aria-pressed", selected === i);
  });
  drawer.hidden = selected < 0;
  document.body.classList.toggle("detail", selected >= 0);
  if (selected < 0) return;
  const [short, name, english, location, so, eng, ref, map, photo] =
    exhibits[selected];
  const count = thumbs[selected].length;
  const xaawo = xaawoCamera;
  const kind =
    xaawo === "face"
      ? tr("Sawir-gacmeed", "Portrait")
      : xaawo === "poster"
        ? tr("Boodh", "Poster")
        : slide < references[selected].length
          ? tr("Sawir", "Photo")
          : tr("Muuqaal 3D", "3D view");
  const query = encodeURIComponent(name + " monument Mogadishu Somalia");
  const link = (url, text, sym) =>
    '<a target="_blank" rel="noopener noreferrer" href="' +
    url +
    '">' +
    icon(sym, 17) +
    text +
    icon(ExternalLink, 14) +
    "</a>";
  drawer.innerHTML = `<button id="close" aria-label="${tr("Xir", "Close")}">${icon(X)}</button>
 <h2>${en ? english : name}</h2><strong>${en ? name : english}</strong>
 <div class="gallery"><img src="${thumbs[selected][slide]}" alt="${short}"><button id="prev" aria-label="${tr("Hore", "Previous")}">${icon(ChevronLeft)}</button><button id="next" aria-label="${tr("Xiga", "Next")}">${icon(ChevronRight)}</button><small>${kind} · ${slide + 1}/${count}</small></div>
 ${selected === 1 ? '<button class="founders" id="rider">' + (slide === 2 ? tr("Taallada oo dhan", "Full monument") : tr("Soo dhawee Sayidka", "View the rider")) + "</button>" : ""}
 ${
   selected === 2
     ? `<div class="xaawo-views"><button class="founders" id="xaawo-base">${xaawo === "base" ? tr("Jaranjarada", "Stairs") : xaawo === "stairs" ? tr("Dhinaca kale", "Other side") : tr("Salka", "Pedestal")}</button>
 <button class="founders" id="xaawo-path">${xaawo === "plaza" ? tr("Janjeerka", "Ramp") : tr("Jidka", "Walkway")}</button>
 <button class="founders" id="xaawo-face">${xaawo === "face" ? tr("Sawirka hore", "Front view") : tr("Wajiga", "View face")}</button>
 <button class="founders" id="xaawo-view">${xaawo === "garden" ? tr("Soo dhawee Xaawo", "View the figure") : tr("Taallada oo dhan", "Full monument")}</button></div>`
     : ""
 }
 ${selected === 3 ? '<button class="founders" id="dhag-figure">' + (slide === 1 ? tr("Taallada oo dhan", "Full monument") : tr("Soo dhawee Dhagaxtuur", "View the figure")) + "</button>" : ""}
 ${selected === 4 ? '<button class="founders" id="axmed-rider">' + (axmedDetail ? tr("Taallada oo dhan", "Full monument") : tr("Soo dhawee Axmed Gurey", "View the rider")) + "</button>" : ""}
 ${selected === 5 ? '<button class="founders">' + (slide === 1 ? tr("Taallada oo dhan", "Full monument") : tr("13-kii aasaase", "View all 13 founders")) + "</button>" : ""}
 <div class="location">${icon(MapPin, 17)}${location}</div><p>${en ? eng : so}</p>
 ${link(map || "https://www.google.com/maps/search/?api=1&query=" + query, map ? tr("Ka eeg khariidadda", "View on map") : tr("Ka raadi khariidadda", "Search Google Maps"), MapPin)}
 ${link(photo || "https://www.google.com/search?tbm=isch&q=" + query, photo ? tr("Hagaha sawirrada", "Photo guide") : tr("Raadi sawirro", "Search reference photos"), Images)}
 ${link(ref || heritage, selected === 2 ? "SomaliArchitecture · Sketchfab" : ref ? tr("Tixraac", "Reference link") : "Horn Heritage", ExternalLink)}
 ${selected === 1 && slide === 3 ? link("https://commons.wikimedia.org/wiki/File:Sayyid_Mohammed_Abdullah_Hassan.jpeg", tr("Isha sawirka", "Photo source"), Images) : ""}
 ${ref ? link(heritage, "Horn Heritage", Images) : ""}`;
  $("#close").onclick = () => focus(-1);
  if (selected === 2) {
    const show = (key) =>
      focus(
        2,
        false,
        xaawoViews.indexOf(pedestalPhotos[key] ?? key),
        false,
        key,
      );
    $("#xaawo-base").onclick = () =>
      show(
        xaawo === "base" ? "stairs" : xaawo === "stairs" ? "reverse" : "base",
      );
    $("#xaawo-path").onclick = () => show(xaawo === "plaza" ? "ramp" : "plaza");
    $("#xaawo-face").onclick = () => show(xaawo === "face" ? "front" : "face");
    $("#xaawo-view").onclick = () =>
      show(xaawo === "garden" ? "front" : "garden");
  }
  if (selected === 3)
    $("#dhag-figure").onclick = () => focus(3, false, slide === 1 ? 0 : 1);
  if (selected === 4)
    $("#axmed-rider").onclick = () => focus(4, false, slide, !axmedDetail);
  if (selected === 1)
    $("#rider").onclick = () => focus(1, false, slide === 2 ? 0 : 2);
  if (selected === 5)
    $(".founders").onclick = () => focus(5, false, slide === 1 ? 0 : 1);
  function changeSlide(step) {
    const next = (slide + step + count) % count;
    if (selected === 4) return focus(4, false, next, axmedDetail);
    if (selected === 1 || selected === 3 || selected === 5 || selected === 2)
      return focus(selected, false, next);
    slide = next;
    renderUI();
  }
  $("#prev").onclick = () => changeSlide(-1);
  $("#next").onclick = () => changeSlide(1);
}
$("#so").onclick = () => {
  en = false;
  renderUI();
};
$("#en").onclick = () => {
  en = true;
  renderUI();
};
$("#light").onclick = () => {
  night = !night;
  if (previousLight !== null) previousLight = night;
  lighting();
  renderUI();
};
$("#home").onclick = () => focus(-1);
$("#entrance").onclick = () => focus(-2);
$("#villa").onclick = () =>
  focus(selected === -4 ? -5 : selected === -5 ? -3 : -4);
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
if (!document.fullscreenEnabled) $("#full").hidden = true;
document.onfullscreenchange = renderUI;
for (const id of ["plus", "minus"])
  $("#" + id).onclick = () => {
    const v = camera.position.clone().sub(control.target);
    move(
      v
        .setLength(
          T.MathUtils.clamp(
            v.length() * (id === "plus" ? 0.75 : 1.33),
            control.minDistance,
            control.maxDistance,
          ),
        )
        .add(control.target),
      control.target.clone(),
    );
  };
let down;
canvas.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
const ray = new T.Raycaster();
function pick(e, inspect = false) {
  ray.setFromCamera(
    new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ),
    camera,
  );
  if (selected === -3 || selected === -5) {
    if (ray.intersectObject(villaGate).length) return selected === -3 ? -5 : -4;
    if (ray.intersectObject(residence).length) return -4;
  }
  let o = ray.intersectObjects(models.filter((o) => o.visible)).find((hit) => {
    let obj = hit.object;
    while (obj) {
      if (!obj.visible) return false;
      obj = obj.parent;
    }
    return true;
  })?.object;
  if (inspect && o?.material.name === "founders") return "founders";
  while (o && !models.includes(o)) o = o.parent;
  return models.indexOf(o);
}
canvas.onclick = (e) => {
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
    if (selected === -2) return focus(-1);
    const i = pick(e, true);
    if (i === "founders") return focus(5, false, slide === 1 ? 0 : 1);
    if (i >= 0 || i <= -4) focus(i);
  }
};
canvas.onpointermove = (e) => {
  if (!e.buttons) canvas.style.cursor = pick(e) !== -1 ? "pointer" : "grab";
};
window.onkeydown = (e) => {
  if (e.key === "Escape") focus(-1);
};

function animate(t) {
  if (flight) {
    const f = flight,
      k = Math.min(1, (t - f.time) / 1100),
      u = k * k * (3 - 2 * k);
    frame(shift.lerpVectors(f.initial, f.endShift, u));
    camera.position.lerpVectors(f.from, f.pos, u);
    control.target.lerpVectors(f.start, f.target, u);
    if (f.orbit) {
      const { start, end, turn } = f.orbit;
      camera.position
        .setFromSphericalCoords(
          T.MathUtils.lerp(start.radius, end.radius, u),
          T.MathUtils.lerp(start.phi, end.phi, u),
          start.theta + turn * u,
        )
        .add(control.target);
    }
    // Lift the route over the gates and the plaza when travelling between sites.
    if (!f.orbit && Math.abs(f.start.z - f.target.z) > 38)
      camera.position.y += Math.sin(Math.PI * u) * 23;
    else if (selected === -1 && f.from.z > gateZ && !f.orbit)
      camera.position.y += Math.sin(Math.PI * u) * 5;
    if (k === 1) flight = null;
  }
  control.update();
  // Cut away foreground objects only when they obstruct the active exhibit.
  const sightline = new T.Line3(camera.position, control.target);
  const groundLine = new T.Line3(
    V(camera.position.x, 0, camera.position.z),
    V(control.target.x, 0, control.target.z),
  );
  const inFront = (point, radius) =>
    selected === 2 &&
    groundLine.closestPointToPoint(point, true, V()).distanceTo(point) < radius;
  const viewRay = new T.Ray(camera.position, sightline.delta(V()).normalize());
  const hit = V();
  for (const { object, bounds } of scenery) {
    const blocked =
      (selected >= 0 ||
        selected === -4 ||
        (selected === -5 && object !== villaGate)) &&
      (bounds.containsPoint(camera.position) ||
        (viewRay.intersectBox(bounds, hit) &&
          hit.distanceTo(camera.position) < control.getDistance()));
    if (object.visible === blocked) renderer.shadowMap.needsUpdate = true;
    object.visible = !blocked;
  }
  models.forEach((model, i) => {
    const middle = model.position.clone().add(V(0, heights[i] * 0.5, 0));
    const nearest = sightline.closestPointToPoint(middle, true, V());
    const flagsInView =
      i === 0 &&
      (inFront(V(5.45, 0, -4.8), 3.8) || inFront(V(3.66, 0, -3.6), 3.2));
    const visible =
      !flagsInView &&
      ((selected < 0 && selected > -4) ||
        i === selected ||
        nearest.distanceTo(middle) >
          (selected <= -4 ? 12 : i === 0 ? 5.6 : 4.6));
    if (visible !== model.visible) renderer.shadowMap.needsUpdate = true;
    model.visible = visible;
  });
  fill.intensity +=
    ((selected === 5
      ? night
        ? 0.25
        : 1.86
      : selected === 2
        ? night
          ? 0.52
          : xaawoViews[slide] === "back"
            ? 1.85
            : 0.44
        : selected === 3
          ? night
            ? 0.52
            : 1.3
          : selected === 4
            ? night
              ? 0.22
              : 1.32
            : 0) -
      fill.intensity) *
    0.15;
  scene.fog.density = Math.min(
    0.012,
    (selected === 0 ? 0.4 : 0.27) / control.getDistance(),
  );
  wave(t * 0.001);
  renderer.render(scene, camera);
  const taken = [];
  const compact = compactLabels.matches;
  const gap = compact ? 15 : 24;
  const footerY = $("footer").getBoundingClientRect().top;

  labels.forEach((b, i) => {
    const [x, z] = coords[i],
      p = V(x, heights[i] + 0.15, z).project(camera),
      left = ((p.x + 1) * innerWidth) / 2,
      top = ((1 - p.y) * innerHeight) / 2;
    if (
      selected !== -1 ||
      p.z > 1 ||
      p.z < -1 ||
      left < 0 ||
      left > innerWidth ||
      top > footerY
    ) {
      b.hidden = true;
      return;
    }
    b.hidden = false;
    const half = b.offsetWidth / 2;
    const nudge = i === 0 && !compact ? -0.23 * half : 0;
    let cx = T.MathUtils.clamp(left + nudge, half + 6, innerWidth - half - 6);
    const y = top - (i === 0 ? 13 : gap) - b.offsetHeight;
    // Nudge neighbouring pills apart, keeping the leader on the actual summit.
    for (const [l, h, w] of taken) {
      if (Math.abs(y - h) >= b.offsetHeight + 4) continue;
      const space = w + half + 5;
      if (Math.abs(cx - l) < space) {
        const next = l + (cx < l ? -space : space);
        if (
          Math.abs(next - left) < half - 6 &&
          next > half + 3 &&
          next < innerWidth - half - 3
        )
          cx = next;
      }
    }
    const minY = mobile() && innerHeight > 620 ? 58 : 10;
    if (
      y < minY ||
      taken.some(
        ([l, h, w]) =>
          Math.abs(l - cx) < w + half + 4 &&
          Math.abs(h - y) < b.offsetHeight + 4,
      )
    ) {
      b.hidden = true;
      return;
    }
    taken.push([cx, y, half]);
    b.style.setProperty(
      "--pin",
      T.MathUtils.clamp(left - cx, -half + 8, half - 8) + "px",
    );
    b.style.transform = `translate(${cx - half}px,${y}px)`;
  });
  requestAnimationFrame(animate);
}
start();
