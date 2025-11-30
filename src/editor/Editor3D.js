import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";

export function startEditor() {
  const viewport = document.body;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111111);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 20, 40);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  viewport.appendChild(renderer.domElement);

  // Lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1));

  // Grid
  scene.add(new THREE.GridHelper(200, 200));

  // Controls
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;

  const transform = new TransformControls(camera, renderer.domElement);
  transform.addEventListener("dragging-changed", e => {
    orbit.enabled = !e.value;
  });
  scene.add(transform);

  // Test drone object
  const geo = new THREE.SphereGeometry(1, 32, 32);
  const mat = new THREE.MeshStandardMaterial({ color: "#00bfff" });
  const drone = new THREE.Mesh(geo, mat);
  scene.add(drone);

  transform.attach(drone);

  // Animation loop
  function animate() {
    requestAnimationFrame(animate);
    orbit.update();
    renderer.render(scene, camera);
  }

  animate();

  // Resize
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
