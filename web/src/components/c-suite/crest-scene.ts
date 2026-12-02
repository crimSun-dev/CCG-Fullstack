// The 3D crest for the home page's close. Loaded only when the close nears the viewport.
// Model: public/c-suite/crest-3d.glb, made from the owner's Assets/Golf_Logo_Layered_3D.glb
// (43 MB, 450k vertices) in headless Blender: decimated to 79k vertices, textures to 1024 WebP.
//
// Motion: the crest turns with scroll as the close rises into view and settles facing front;
// once settled it only breathes (a slow sway) and leans a little toward the pointer. It renders
// only while on screen. Reduced motion never loads this file; the still emblem stands in.

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type CrestScene = {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  setVisible(v: boolean): void;
  dispose(): void;
};

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export type CrestMode = "settle" | "spin";

export async function createCrestScene(canvas: HTMLCanvasElement, src: string, mode: CrestMode = "settle"): Promise<CrestScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 4.6);

  // A warm key from the upper left (lamplight in the pavilion) and a jade rim from behind.
  const key = new THREE.DirectionalLight(0xfff3e2, 2.0);
  key.position.set(-2.5, 2.5, 3);
  const rim = new THREE.DirectionalLight(0x72d4a0, 1.6);
  rim.position.set(2.5, -1, -3);
  scene.add(key, rim, new THREE.AmbientLight(0xf8f4e8, 0.25));

  const gltf = await new GLTFLoader().loadAsync(src);
  const crest = gltf.scene;
  // Centre and fit: the model spans about 1.9 x 1.5 units.
  const box = new THREE.Box3().setFromObject(crest);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  crest.position.sub(centre);
  const pivot = new THREE.Group();
  pivot.add(crest);
  pivot.scale.setScalar(1.95 / Math.max(size.x, size.y));
  scene.add(pivot);

  crest.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const m = mesh.material as THREE.MeshStandardMaterial;
      m.envMapIntensity = 1.0;
    }
  });

  let progress = 0;
  let px = 0;
  let py = 0;
  let lx = 0;
  let ly = 0;
  let visible = true;
  let frame = 0;
  const clock = new THREE.Clock();

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const draw = () => {
    frame = 0;
    const t = clock.getElapsedTime();
    lx += (px - lx) * 0.06;
    ly += (py - ly) * 0.06;
    if (mode === "spin") {
      // The finial on the hero sign: a slow turntable, about 14 seconds a turn.
      pivot.rotation.y = t * 0.45 + lx * 0.2;
      pivot.rotation.x = -0.08 + ly * -0.1;
      pivot.position.y = Math.sin(t * 0.9) * 0.03;
    } else {
      const settle = ease(progress);
      // From a three-quarter turn away to facing front as the close arrives.
      pivot.rotation.y = (1 - settle) * Math.PI * 1.5 + Math.sin(t * 0.5) * 0.08 * settle + lx * 0.25;
      pivot.rotation.x = (1 - settle) * -0.25 + ly * -0.15;
      pivot.position.y = Math.sin(t * 0.8) * 0.03 * settle;
    }
    renderer.render(scene, camera);
    if (visible) frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  return {
    setProgress(p) {
      progress = Math.min(1, Math.max(0, p));
    },
    setPointer(x, y) {
      px = x;
      py = y;
    },
    setVisible(v) {
      visible = v;
      if (v && !frame) frame = requestAnimationFrame(draw);
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
