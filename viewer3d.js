import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Initialise a 3D viewer for each canvas with class 'model-canvas'
document.querySelectorAll('.model-canvas').forEach(initViewer);

function initViewer(canvas) {
  const modelPath = canvas.dataset.model;
  if (!modelPath) return;

  const wrap = canvas.parentElement;
  const loadingEl = wrap.querySelector('.viewer-loading');

  // ── Renderer ──
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0xf8f8f8, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  // ── Scene ──
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf8f8f8);

  // ── Camera ──
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 10000);

  // ── Lights ──
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);

  const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.5);
  dirLight2.position.set(-5, 5, -5);
  scene.add(dirLight2);

  const hemiLight = new THREE.HemisphereLight(0xddeeff, 0x0f0e0d, 0.4);
  scene.add(hemiLight);

  // ── OrbitControls ──
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.2;
  controls.minDistance = 0.1;
  controls.maxDistance = 5000;

  // ── Sizing helper ──
  function resize() {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // ── Load model ──
  const loader = new GLTFLoader();
  loader.load(
    modelPath,
    (gltf) => {
      const model = gltf.scene;
      scene.add(model);

      // Auto-fit camera
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = camera.fov * (Math.PI / 180);
      let dist = maxDim / (2 * Math.tan(fov / 2));
      dist *= 1.6; // padding

      camera.position.set(center.x + dist * 0.5, center.y + dist * 0.4, center.z + dist);
      camera.lookAt(center);

      controls.target.copy(center);
      controls.update();

      // Hide loading
      if (loadingEl) loadingEl.style.display = 'none';
    },
    (progress) => {
      if (loadingEl && progress.total > 0) {
        const pct = Math.round((progress.loaded / progress.total) * 100);
        loadingEl.textContent = `Loading 3D Model… ${pct}%`;
      }
    },
    (error) => {
      console.error('Error loading model:', modelPath, error);
      if (loadingEl) loadingEl.textContent = 'Failed to load 3D model.';
    }
  );

  // ── Animation loop ──
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
