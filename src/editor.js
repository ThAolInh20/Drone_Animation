// editor.js — GLOBAL THREE.JS r149 version
// THREE (ES MODULE)
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";


// ====== STATE ======
const state = {
  drones: new Map(),
  selected: null,
  snap: true,
  gridSize: 1,
  timeline: [],
  playing: false,
  playStart: 0,
  playStartTime: 0
};

// ====== DOM ======
const viewport = document.getElementById("viewport");
const btnAddDrone = document.getElementById("btnAddDrone");
const btnDuplicate = document.getElementById("btnDuplicate");
const btnDelete = document.getElementById("btnDelete");
const btnAlignX = document.getElementById("btnAlignX");
const btnAlignY = document.getElementById("btnAlignY");
const btnSnap = document.getElementById("btnSnap");
const snapState = document.getElementById("snapState");
const btnExport = document.getElementById("btnExport");
const fileInput = document.getElementById("fileInput");

const selInfo = document.getElementById("selInfo");
const inputs = {
  posX: document.getElementById("posX"),
  posY: document.getElementById("posY"),
  posZ: document.getElementById("posZ"),
  rotX: document.getElementById("rotX"),
  rotY: document.getElementById("rotY"),
  rotZ: document.getElementById("rotZ"),
  scale: document.getElementById("scale"),
  size: document.getElementById("size"),
  color: document.getElementById("color"),
  apply: document.getElementById("applyProps"),
};

const btnAddKF = document.getElementById("btnAddKF");
const kfList = document.getElementById("kfList");
const btnPlay = document.getElementById("btnPlay");
const btnPause = document.getElementById("btnPause");
const timelineTime = document.getElementById("timelineTime");
const btnImport = document.getElementById("btnImport");
const btnClear = document.getElementById("btnClear");

// ====== THREE SCENE ======
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x041018);

const camera = new THREE.PerspectiveCamera(60, 2, 0.1, 1000);
camera.position.set(0, 20, 40);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(800, 600);
viewport.appendChild(renderer.domElement);

// Lights
scene.add(new THREE.HemisphereLight(0xffffff, 0x080820, 0.9));
const dir = new THREE.DirectionalLight(0xffffff, 0.8);
dir.position.set(10, 40, 20);
scene.add(dir);

// Grid
scene.add(new THREE.GridHelper(200, 200));

// Controls
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;

const transform = new TransformControls(camera, renderer.domElement);
scene.add(transform);

// Raycaster
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function render() {
  orbit.update();
  renderer.render(scene, camera);
}

function animate() {
  requestAnimationFrame(animate);
  render();
}
animate();

// ====== DRONE CREATION ======
function newDroneId() {
  return "d_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 1000);
}

function createDroneMesh(size = 0.9, color = "#00bfff") {
  const geo = new THREE.SphereGeometry(size, 16, 16);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color).multiplyScalar(0.1),
  });
  return new THREE.Mesh(geo, mat);
}

function addDroneAt(pos = { x: 0, y: 5, z: 0 }, opts = {}) {
  const id = newDroneId();
  const size = opts.size ?? 0.9;
  const color = opts.color ?? "#00bfff";

  const mesh = createDroneMesh(size, color);
  mesh.position.set(pos.x, pos.y, pos.z);
  mesh.userData._id = id;

  scene.add(mesh);

  state.drones.set(id, {
    id,
    mesh,
    data: {
      pos: pos,
      rot: { x: 0, y: 0, z: 0 },
      scale: 1,
      color,
      size
    }
  });

  return id;
}

// ====== SELECT ======
function selectDroneById(id) {
  if (!id) {
    transform.detach();
    state.selected = null;
    updateSelectionUI();
    return;
  }

  const rec = state.drones.get(id);
  if (!rec) return;

  state.selected = id;
  transform.attach(rec.mesh);
  updateSelectionUI();
}

// ====== POINTER SELECT ======
renderer.domElement.addEventListener("pointerdown", (ev) => {
  pointer.x = (ev.offsetX / renderer.domElement.clientWidth) * 2 - 1;
  pointer.y = -(ev.offsetY / renderer.domElement.clientHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects([...state.drones.values()].map(d => d.mesh));

  if (hits.length) selectDroneById(hits[0].object.userData._id);
  else selectDroneById(null);
});

// ====== INIT ======
addDroneAt({ x: -4, y: 4, z: 0 }, { color: "#00bfff" });
addDroneAt({ x: 0,  y: 4, z: 0 }, { color: "#ffbf36" });
addDroneAt({ x: 4,  y: 4, z: 0 }, { color: "#ff0043" });
