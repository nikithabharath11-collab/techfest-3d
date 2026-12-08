// The Aether Orrery: a scroll-driven Three.js tour of Techfest 2026.
// Every model is built from primitives in code. No external 3D assets.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = matchMedia("(max-width: 760px)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ------------------------------------------------------------------ */
/* Renderer, scene, camera                                             */
/* ------------------------------------------------------------------ */
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07060f, 0.022);
scene.background = new THREE.Color(0x07060f);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
scene.environmentIntensity = 0.6; // r160 ignores this; brass roughness keeps reflections soft

const camera = new THREE.PerspectiveCamera(isMobile ? 62 : 45, innerWidth / innerHeight, 0.1, 300);
camera.position.set(0, 7, 30);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.45, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

scene.add(new THREE.HemisphereLight(0x9fa8ff, 0x1a0f10, 0.55));
const key = new THREE.DirectionalLight(0xffe2b8, 1.6); key.position.set(8, 14, 10); scene.add(key);
const rim = new THREE.PointLight(0x6ff7ff, 22, 40, 1.8); rim.position.set(0, 2, 0); scene.add(rim);

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */
const M = {
  brass: new THREE.MeshStandardMaterial({ color: 0xa87c45, metalness: 0.9, roughness: 0.42, envMapIntensity: 0.55 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x8890a8, metalness: 0.9, roughness: 0.38, envMapIntensity: 0.6 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x1c1830, metalness: 0.6, roughness: 0.5 }),
  hull: new THREE.MeshStandardMaterial({ color: 0x9d97b8, metalness: 0.55, roughness: 0.35, envMapIntensity: 0.45 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x6ff7ff, metalness: 0, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55, emissive: 0x1a6670, emissiveIntensity: 0.6 }),
  glow: (c, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false }),
  line: c => new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.3), transparent: true, opacity: 0.9, toneMapped: false }),
};

/* ------------------------------------------------------------------ */
/* The orrery: a glowing core, brass rings, and five stations          */
/* ------------------------------------------------------------------ */
const orrery = new THREE.Group(); scene.add(orrery);

const core = new THREE.Group(); orrery.add(core);
const coreSolid = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), M.glow(0x6ff7ff, 1.6)); core.add(coreSolid);
const coreFacets = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0), new THREE.MeshStandardMaterial({ color: 0x1c1830, metalness: 0.8, roughness: 0.3, flatShading: true, transparent: true, opacity: 0.55 })); core.add(coreFacets);
const coreShell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.4, 1)), M.line(0xe3b46a)); core.add(coreShell);
const coreCage = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.05, 8, 96), M.brass); coreCage.rotation.x = Math.PI / 2; core.add(coreCage);

// Concentric orbit rings with engraved tick marks.
const RADIUS = 11;
[RADIUS - 0.2, RADIUS + 0.9, 6].forEach((r, i) => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, i === 2 ? 0.04 : 0.07, 8, 200), M.brass);
  ring.rotation.x = Math.PI / 2; orrery.add(ring);
});
const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.5), M.brass, 120);
const tmp = new THREE.Object3D();
for (let i = 0; i < 120; i++) {
  const a = (i / 120) * Math.PI * 2;
  tmp.position.set(Math.cos(a) * (RADIUS + 0.35), 0, Math.sin(a) * (RADIUS + 0.35));
  tmp.lookAt(0, 0, 0); tmp.scale.setScalar(i % 10 === 0 ? 2.2 : 1); tmp.updateMatrix();
  ticks.setMatrixAt(i, tmp.matrix);
}
orrery.add(ticks);

// Label sprite drawn on a canvas, so no font files are needed.
function label(text, color = "#6ff7ff") {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  g.font = "600 44px 'JetBrains Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 18; g.fillText(text, 256, 64);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  s.scale.set(2.8, 0.7, 1); return s;
}

/* ---------- station models ---------- */
function makeBot() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 1.6), M.dark); body.position.y = 0.55; g.add(body);
  const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.8, 1.6, 3, 1), M.steel);
  wedge.rotation.set(Math.PI / 2, 0, Math.PI / 2); wedge.scale.set(1, 1, 0.5); wedge.position.set(1.45, 0.42, 0); g.add(wedge);
  for (const [x, z] of [[-0.8, 0.9], [0.8, 0.9], [-0.8, -0.9], [0.8, -0.9]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20), M.steel); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 12), M.steel); mast.position.y = 1.1; g.add(mast);
  const spinner = new THREE.Group(); spinner.position.y = 1.35; g.add(spinner);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.34), M.steel); spinner.add(bar);
  for (const s of [-1, 1]) { const tip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.38), M.glow(0xff6b4a)); tip.position.x = s * 1.6; spinner.add(tip); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), M.glow(0xff6b4a)); eye.position.set(1.0, 0.95, 0); g.add(eye);
  g.userData.spinner = spinner;
  return g;
}

function makeCraft() {
  const g = new THREE.Group(), hover = new THREE.Group(); g.add(hover);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.8, 8, 20), M.hull); body.rotation.z = Math.PI / 2; body.position.y = 1.4; hover.add(body);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.glass); canopy.scale.set(1.5, 0.8, 0.9); canopy.position.set(0.35, 1.62, 0); hover.add(canopy);
  const rotors = [];
  for (const [x, z] of [[1.3, 1.3], [-1.3, 1.3], [1.3, -1.3], [-1.3, -1.3]]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, Math.hypot(x, z), 8), M.dark);
    arm.position.set(x / 2, 1.5, z / 2); arm.rotation.set(0, Math.atan2(-z, x), Math.PI / 2); hover.add(arm);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 12), M.dark); hub.position.set(x, 1.6, z); hover.add(hub);
    const rotor = new THREE.Group(); rotor.position.set(x, 1.72, z);
    for (let k = 0; k < 2; k++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 0.12), M.hull); blade.rotation.y = k * Math.PI / 2; rotor.add(blade); }
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.015, 6, 48), M.glow(0x6ff7ff, 1.1)); halo.rotation.x = Math.PI / 2; rotor.add(halo);
    hover.add(rotor); rotors.push(rotor);
  }
  for (const z of [-0.5, 0.5]) { const skid = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), M.dark); skid.position.set(0, 0.7, z); hover.add(skid); }
  g.userData = { hover, rotors };
  return g;
}

function makeGlobe() {
  const g = new THREE.Group(), globe = new THREE.Group(); globe.position.y = 1.6; g.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.3, 40, 30), new THREE.MeshStandardMaterial({ color: 0x0d1b3a, metalness: 0.3, roughness: 0.6 })));
  const mat = M.line(0x6ff7ff);
  for (let i = 1; i < 8; i++) {           // parallels
    const lat = -Math.PI / 2 + (i / 8) * Math.PI, r = Math.cos(lat) * 1.32, y = Math.sin(lat) * 1.32, pts = [];
    for (let k = 0; k <= 64; k++) { const a = (k / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
  for (let i = 0; i < 10; i++) {          // meridians
    const a = (i / 10) * Math.PI, pts = [];
    for (let k = 0; k <= 48; k++) { const t = (k / 48) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * 1.32 * Math.cos(a), Math.sin(t) * 1.32, Math.cos(t) * 1.32 * Math.sin(a))); }
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.05, 8, 80, Math.PI * 1.4), M.brass); meridian.position.y = 1.6; meridian.rotation.z = Math.PI * 0.8; g.add(meridian);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.5, 0.6, 16), M.brass); stand.position.y = 0.3; g.add(stand);
  const delegates = new THREE.Group(); delegates.position.y = 1.6; g.add(delegates);
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), M.glow(i % 2 ? 0xe3b46a : 0x6ff7ff)); const a = (i / 6) * Math.PI * 2; d.position.set(Math.cos(a) * 2.1, Math.sin(a * 2) * 0.3, Math.sin(a) * 2.1); delegates.add(d); }
  g.userData = { globe, delegates };
  return g;
}

function makeCube() {
  const g = new THREE.Group(), cube = new THREE.Group(); cube.position.y = 1.7; g.add(cube);
  const bits = [], geo = new THREE.BoxGeometry(0.62, 0.62, 0.62);
  let n = 0;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const lit = (n++ * 7) % 5 === 0;
    const m = new THREE.Mesh(geo, lit ? M.glow(n % 2 ? 0x7dff9b : 0x6ff7ff) : M.dark);
    const home = new THREE.Vector3(x, y, z).multiplyScalar(0.7);
    m.position.copy(home); cube.add(m);
    bits.push({ m, home, out: home.clone().multiplyScalar(2.6).add(new THREE.Vector3((Math.random() - .5), (Math.random() - .5), (Math.random() - .5))) });
  }
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.3, 2.3, 2.3)), M.line(0x7dff9b)); cube.add(frame);
  g.userData = { cube, bits, frame };
  return g;
}

function makeDish() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 20; i++) { const r = (i / 20) * 1.8; pts.push(new THREE.Vector2(r, r * r * 0.28)); }
  const dishMat = M.hull.clone(); dishMat.side = THREE.DoubleSide;
  const dishPivot = new THREE.Group(); dishPivot.position.y = 2.0; dishPivot.rotation.z = -0.6; g.add(dishPivot);
  dishPivot.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), dishMat));
  for (let k = 0; k < 3; k++) { const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), M.steel); const a = (k / 3) * Math.PI * 2; strut.position.set(Math.cos(a) * 0.55, 0.95, Math.sin(a) * 0.55); strut.lookAt(0, 1.7, 0); strut.rotateX(Math.PI / 2); dishPivot.add(strut); }
  const feed = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), M.glow(0xe3b46a)); feed.position.y = 1.7; dishPivot.add(feed);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 2.0, 14), M.brass); tower.position.y = 1.0; g.add(tower);
  g.userData = { dishPivot, waves: [] };
  return g;
}

/* ---------- place stations on the ring ---------- */
const STATIONS = [
  { name: "Robowars", tip: "Click: spin up the weapon", make: makeBot, color: 0xff6b4a, bg: 0x160807 },
  { name: "TechExpo", tip: "Click: test hover", make: makeCraft, color: 0x6ff7ff, bg: 0x04141a },
  { name: "MUN", tip: "Click: order in the house", make: makeGlobe, color: 0x8fb4ff, bg: 0x080d22 },
  { name: "Hackathons", tip: "Click: take it apart", make: makeCube, color: 0x7dff9b, bg: 0x06120a },
  { name: "Keynotes", tip: "Click: send a signal", make: makeDish, color: 0xe3b46a, bg: 0x140c1c },
];
const PROLOGUE_BG = 0x07060f, FINALE_BG = 0x05040b;
const pickables = [];
STATIONS.forEach((s, i) => {
  const a = (i / STATIONS.length) * Math.PI * 2 + Math.PI / 2;
  const root = new THREE.Group();
  root.position.set(Math.cos(a) * RADIUS, Math.sin(i * 1.7) * 0.8, Math.sin(a) * RADIUS);
  orrery.add(root);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.25, 48), M.dark); root.add(plinth);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.035, 6, 80), M.glow(s.color, 1)); halo.rotation.x = Math.PI / 2; halo.position.y = 0.14; root.add(halo);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, RADIUS - 3.2, 6), M.brass);
  arm.position.set(-Math.cos(a) * (RADIUS + 3.2) / 2 + Math.cos(a) * 0 , -root.position.y / 2, -Math.sin(a) * (RADIUS + 3.2) / 2);
  arm.position.set(-Math.cos(a) * (RADIUS - 3.2) / 2 - Math.cos(a) * 1.6, -root.position.y, -Math.sin(a) * (RADIUS - 3.2) / 2 - Math.sin(a) * 1.6);
  arm.rotation.set(Math.PI / 2, 0, -a + Math.PI / 2); root.add(arm);
  const model = s.make(); root.add(model);
  const tag = label(`${["I", "II", "III", "IV", "V"][i]} · ${s.name.toUpperCase()}`, "#" + new THREE.Color(s.color).getHexString());
  tag.position.y = 4.6; root.add(tag);
  const lamp = new THREE.PointLight(s.color, 18, 9, 2); lamp.position.y = 3; root.add(lamp);
  root.lookAt(0, root.position.y, 0); root.rotateY(Math.PI); // face outward, toward the camera path
  s.root = root; s.model = model; s.tag = tag; s.angle = a; s.kick = 0; s.halo = halo;
  model.traverse(o => { if (o.isMesh) { o.userData.station = i; pickables.push(o); } });
});

/* ---------- aether particles ---------- */
const P = 2200, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(P * 3), pCol = new Float32Array(P * 3);
const cA = new THREE.Color(0x6ff7ff), cB = new THREE.Color(0xe3b46a);
for (let i = 0; i < P; i++) {
  const r = 14 + Math.random() * 60, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
  pPos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)], i * 3);
  const c = Math.random() < 0.75 ? cA : cB; pCol.set([c.r, c.g, c.b], i * 3);
}
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(dust);

// Sparks for Robowars (pooled).
const SP = 160, spGeo = new THREE.BufferGeometry(), spPos = new Float32Array(SP * 3), spVel = Array.from({ length: SP }, () => new THREE.Vector3()), spLife = new Float32Array(SP);
spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 0.16, color: new THREE.Color(0xffb27a).multiplyScalar(2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
sparks.frustumCulled = false; STATIONS[0].root.add(sparks);
function burst(n = 60) {
  let made = 0;
  for (let i = 0; i < SP && made < n; i++) if (spLife[i] <= 0) {
    spLife[i] = 1; spPos.set([(Math.random() - .5) * 3, 1.35, (Math.random() - .5) * 0.6], i * 3);
    spVel[i].set((Math.random() - .5) * 0.5, Math.random() * 0.25 + 0.05, (Math.random() - .5) * 0.5); made++;
  }
}

/* ------------------------------------------------------------------ */
/* Camera path: one keyframe per chapter                               */
/* ------------------------------------------------------------------ */
const keys = [];
keys.push({ pos: new THREE.Vector3(0, 9, 34), look: new THREE.Vector3(0, 0, 0), bg: PROLOGUE_BG });
STATIONS.forEach((s, i) => {
  const out = new THREE.Vector3(Math.cos(s.angle), 0, Math.sin(s.angle));
  const side = new THREE.Vector3().crossVectors(out, new THREE.Vector3(0, 1, 0)); // camera-right direction
  const base = s.root.position.clone(); base.y += 1.6;
  const pos = base.clone().addScaledVector(out, isMobile ? 9.5 : 8).add(new THREE.Vector3(0, 2.2, 0));
  // Panels alternate left/right; nudge the look target so the model sits on the free side.
  const panelLeft = i % 2 === 0;
  const look = base.clone();
  if (isMobile) look.y -= 1.6; else look.addScaledVector(side, panelLeft ? 2.6 : -2.6);
  keys.push({ pos, look, bg: s.bg });
});
keys.push({ pos: new THREE.Vector3(0, 30, 26), look: new THREE.Vector3(0, -2, 0), bg: FINALE_BG });

/* ------------------------------------------------------------------ */
/* Scroll → chapter progress                                           */
/* ------------------------------------------------------------------ */
const chapters = [...document.querySelectorAll(".chapter")];
const railLinks = [...document.querySelectorAll(".rail a")];
let target = 0, current = 0;
function readScroll() {
  const mid = scrollY + innerHeight / 2;
  const centers = chapters.map(c => c.offsetTop + c.offsetHeight / 2);
  if (mid <= centers[0]) target = 0;
  else if (mid >= centers[centers.length - 1]) target = centers.length - 1;
  else for (let i = 0; i < centers.length - 1; i++) if (mid < centers[i + 1]) { target = i + (mid - centers[i]) / (centers[i + 1] - centers[i]); break; }
}
addEventListener("scroll", readScroll, { passive: true });
readScroll();

const panelObs = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("in", e.isIntersecting)), { threshold: 0.25 });
document.querySelectorAll(".panel").forEach(p => panelObs.observe(p));

/* ------------------------------------------------------------------ */
/* Pointer: hover highlight, tooltip, click actions                    */
/* ------------------------------------------------------------------ */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), tooltip = document.getElementById("tooltip");
let hovered = -1, mx = 0, my = 0;
addEventListener("pointermove", e => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  mx = ndc.x; my = ndc.y;
  tooltip.style.left = e.clientX + "px"; tooltip.style.top = e.clientY + "px";
});
function pick() {
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables, false)[0];
  return hit ? hit.object.userData.station : -1;
}
function activate(i) {
  const s = STATIONS[i]; s.kick = 1;
  if (i === 0) burst(90);
  if (i === 4) for (let k = 0; k < 3; k++) setTimeout(() => emitWave(s), k * 220);
}
canvas.addEventListener("click", e => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const i = pick(); if (i >= 0) activate(i);
});
// panels sit above the canvas; let clicks on empty chapter space reach the 3D objects
document.querySelector("main").addEventListener("click", e => {
  if (e.target.closest(".panel")) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const i = pick(); if (i >= 0) activate(i);
});

function emitWave(s) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 6, 64), M.glow(0xe3b46a).clone());
  ring.material.transparent = true;
  const piv = s.model.userData.dishPivot;
  ring.position.y = 1.9; ring.rotation.x = Math.PI / 2; piv.add(ring);
  s.model.userData.waves.push({ ring, t: 0 });
}

/* ------------------------------------------------------------------ */
/* Animation loop                                                      */
/* ------------------------------------------------------------------ */
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), lookNow = new THREE.Vector3(0, 0, 0);
const bgA = new THREE.Color(), bgB = new THREE.Color();
const clock = new THREE.Clock();
let waveTimer = 0, first = true, elapsed = 0;
// ?record: the demo recorder drives frames itself, so video stays smooth
// even on a slow software renderer.
const RECORD = new URLSearchParams(location.search).has("record");

function frame(fixedDt) {
  const dt = fixedDt ?? Math.min(clock.getDelta(), 0.05);
  const t = (elapsed += dt);
  current += (target - current) * (1 - Math.pow(0.0015, dt)); // critically-damped-ish follow

  // camera: hold on each station, glide between them along a lifted arc
  const seg = Math.min(Math.floor(current), keys.length - 2), f = current - seg;
  const e = smooth(0.18, 0.82, f);
  const A = keys[seg], B = keys[seg + 1];
  camPos.lerpVectors(A.pos, B.pos, e);
  camPos.y += Math.sin(e * Math.PI) * 4.5;                     // swoop up between worlds
  const pull = Math.sin(e * Math.PI) * 0.18;                   // and pull out a little
  camPos.multiplyScalar(1 + pull);
  camLook.lerpVectors(A.look, B.look, e);
  if (!isMobile) { camPos.x += mx * 0.8; camPos.y += my * 0.5; }
  const follow = 1 - Math.pow(0.0005, dt);                    // frame-rate independent easing
  camera.position.lerp(camPos, follow);
  lookNow.lerp(camLook, follow);
  camera.lookAt(lookNow);

  // background + fog colour transition between chapters
  bgA.setHex(A.bg); bgB.setHex(B.bg); bgA.lerp(bgB, e);
  scene.background.copy(bgA); scene.fog.color.copy(bgA);

  // core
  core.rotation.y = t * 0.25; coreShell.rotation.x = t * 0.18; coreSolid.rotation.z = -t * 0.3;
  coreSolid.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
  orrery.rotation.y = Math.sin(t * 0.05) * 0.02;
  dust.rotation.y = t * 0.012 + current * 0.15;

  // hover
  const h = pick();
  if (h !== hovered) {
    hovered = h; canvas.style.cursor = h >= 0 ? "pointer" : "";
    document.body.style.cursor = h >= 0 ? "pointer" : "";
    tooltip.textContent = h >= 0 ? STATIONS[h].tip : ""; tooltip.classList.toggle("show", h >= 0);
  }

  STATIONS.forEach((s, i) => {
    const near = 1 - clamp(Math.abs(current - (i + 1)));      // 1 when this chapter is active
    const sc = 1 + (hovered === i ? 0.06 : 0) + near * 0.08;
    s.model.scale.lerp(new THREE.Vector3(sc, sc, sc), 1 - Math.pow(0.002, dt));
    s.halo.material.color.setHex(s.color).multiplyScalar(0.8 + near * 1.4 + s.kick * 2.5);
    s.kick = Math.max(0, s.kick - dt * 0.6);
    s.tag.material.opacity = 1 - near * 0.95;           // hide the label of the world you're visiting
    const u = s.model.userData;
    if (i === 0) u.spinner.rotation.y += dt * (4 + s.kick * 40);
    if (i === 1) { u.rotors.forEach((r, k) => r.rotation.y += dt * (14 + s.kick * 30) * (k % 2 ? 1 : -1)); u.hover.position.y = Math.sin(t * 1.6) * 0.12 + Math.sin(Math.min(1, s.kick) * Math.PI) * 1.6; u.hover.rotation.z = Math.sin(t * 1.1) * 0.03; }
    if (i === 2) { u.globe.rotation.y += dt * (0.3 + s.kick * 6); u.delegates.rotation.y -= dt * (0.6 + s.kick * 3); const p = 1 + Math.sin(s.kick * Math.PI * 3) * 0.08 * s.kick; u.globe.scale.setScalar(p); }
    if (i === 3) {
      u.cube.rotation.y += dt * 0.35; u.cube.rotation.x = Math.sin(t * 0.4) * 0.3;
      const spread = Math.sin(Math.min(1, s.kick) * Math.PI);
      u.bits.forEach(b => { b.m.position.lerpVectors(b.home, b.out, spread); b.m.rotation.x = spread * 2; });
      u.frame.material.opacity = 0.9 - spread * 0.8;
    }
    if (i === 4) {
      u.dishPivot.rotation.y = Math.sin(t * 0.3) * 0.5;
      waveTimer += dt; if (waveTimer > 1.6 && near > 0.5) { waveTimer = 0; emitWave(s); }
      u.waves = u.waves.filter(w => {
        w.t += dt; w.ring.position.y = 1.9 + w.t * 2.5; w.ring.scale.setScalar(1 + w.t * 3); w.ring.material.opacity = Math.max(0, 1 - w.t / 1.4);
        if (w.t > 1.4) { w.ring.parent.remove(w.ring); w.ring.geometry.dispose(); return false; }
        return true;
      });
    }
  });

  // sparks
  for (let i = 0; i < SP; i++) if (spLife[i] > 0) {
    spLife[i] -= dt * 0.9; spVel[i].y -= dt * 0.6;
    spPos[i * 3] += spVel[i].x; spPos[i * 3 + 1] += spVel[i].y; spPos[i * 3 + 2] += spVel[i].z;
    if (spLife[i] <= 0) spPos[i * 3 + 1] = -999;
  }
  spGeo.attributes.position.needsUpdate = true;
  if (STATIONS[0].kick > 0.4 && Math.random() < 0.5) burst(4);

  // chapter rail
  const active = Math.round(current);
  railLinks.forEach((a, i) => a.classList.toggle("on", i === active));

  composer.render();
  if (first) { first = false; document.getElementById("loader").classList.add("done"); }
  if (RECORD) return;
  if (!reduceMotion || Math.abs(target - current) > 0.001) requestAnimationFrame(() => frame());
  else setTimeout(() => requestAnimationFrame(() => frame()), 120);
}
if (RECORD) frame(1 / 30); else requestAnimationFrame(() => frame());

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  readScroll();
});

// Hooks for the demo recorder (harmless in production).
window.__orrery = {
  activate,
  step: dt => frame(dt),
  screen(i) {                         // where a station's model sits on screen
    const v = new THREE.Vector3(); STATIONS[i].model.getWorldPosition(v); v.y += 1.4; v.project(camera);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  },
};
