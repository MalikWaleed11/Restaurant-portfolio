// The hero's glossy knot in three.js, drawn one frame at a time by render.mts.
import * as THREE from "three";

let renderer, scene, camera, knot;

window.setup = (px, opts = {}) => {
  const canvas = document.createElement("canvas");
  document.body.appendChild(canvas);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(px, px, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // A dark studio with a few soft boxes, so the metal shows deep shadows and
  // bright, clean highlights (a bright room all round looks flat).
  const room = new THREE.Scene();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(opts.dark ?? "#2a1c14").multiplyScalar(opts.darkLevel ?? 1), side: THREE.BackSide }));
  room.add(shell);
  const panel = (color, intensity, pos, scale) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.scale.set(...scale);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel("#fff6ea", opts.key ?? 7, [-7, 7, 6], [7, 5, 1]);
  panel("#ffd3a1", opts.strip ?? 5, [9, 1, 3], [1.4, 12, 1]);
  panel("#ff8a3d", opts.under ?? 3.5, [0, -9, 3], [14, 2.5, 1]);
  panel("#fff1df", opts.top ?? 4, [2, 10, -4], [10, 1.2, 1]);
  panel("#ffe2bf", 2.5, [-9, -2, -6], [1.2, 8, 1]);
  // A broad, soft front light, so the faces toward you aren't lost in shadow.
  panel("#ffe9d2", opts.front ?? 1.6, [-2, 1, 12], [14, 9, 1]);
  scene.environment = pmrem.fromScene(room, 0.02).texture;

  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, opts.distance ?? 9.2);

  const key = new THREE.DirectionalLight("#fff1e0", 2.2);
  key.position.set(-4, 6, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#ffcf9a", 3);
  rim.position.set(5, -2, -4);
  scene.add(rim);

  const geometry = new THREE.TorusKnotGeometry(1, opts.tube ?? 0.32, 1000, 112, 2, 3);
  const material = new THREE.MeshPhysicalMaterial({
    color: opts.color ?? "#f09048",
    metalness: opts.metalness ?? 1,
    roughness: opts.roughness ?? 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: opts.env ?? 1,
    iridescence: opts.iridescence ?? 0.25,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 200,
    iridescenceThicknessMaximum: 600,
  });
  knot = new THREE.Mesh(geometry, material);
  scene.add(knot);
};

// t from 0 to 1 is one loop: the knot turns a third of the way round its own
// axis (it looks the same every third), and its axis sways and back.
window.draw = (t) => {
  const turn = (t * Math.PI * 2) / 3;
  const sway = Math.sin(t * Math.PI * 2);
  const sway2 = Math.cos(t * Math.PI * 2);
  knot.rotation.set(0, 0, 0);
  knot.quaternion.identity();
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.55 + sway * 0.12, 0.35 + sway2 * 0.1, 0.2, "XYZ"));
  const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), turn);
  knot.quaternion.copy(tilt).multiply(spin);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL("image/png");
};
