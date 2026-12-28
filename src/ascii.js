import {
  AmbientLight, BoxGeometry, DirectionalLight, Group, Mesh, MeshLambertMaterial,
  PerspectiveCamera, Scene, WebGLRenderer, WebGLRenderTarget,
} from 'three';

const RAMP = ' .:-=+*#%@';
const CELL_RATIO = 0.6 / 1.1; // largeur / hauteur d'un caractère, cf. .ascii dans styles.css
const FRAME = 1000 / 20;

function box(group, [w, h, d], [x, y, z], shade = 1) {
  const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshLambertMaterial());
  mesh.material.color.setScalar(shade);
  mesh.position.set(x, y, z);
  group.add(mesh);
}

const models = {
  bw(group) {
    const rows = ['####...#...#', '#...#..#...#', '#...#..#...#', '####...#.#.#', '#...#..#.#.#', '#...#..##.##', '####...#...#'];
    rows.forEach((row, y) => [...row].forEach((cell, x) => {
      if (cell === '#') box(group, [1, 1, 1.4], [x - 5.5, 3 - y, 0]);
    }));
    group.scale.setScalar(0.35);
  },
  disk(group) {
    box(group, [2.6, 2.6, 0.3], [0, 0, 0], 0.3);
    box(group, [1.3, 0.8, 0.12], [0.1, 0.88, 0.2], 1);
    box(group, [0.3, 0.55, 0.06], [0.4, 0.88, 0.28], 0.05);
    box(group, [1.9, 1.15, 0.06], [0, -0.6, 0.17], 0.75);
  },
  calendar(group) {
    box(group, [3, 2.6, 0.2], [0, 0, 0], 0.12);
    box(group, [3, 0.45, 0.35], [0, 1.08, 0.05], 0.9);
    for (let i = 0; i < 15; i++) {
      const selected = i === 7;
      box(group, [0.42, 0.42, selected ? 0.6 : 0.15], [(i % 5 - 2) * 0.57, 0.42 - Math.floor(i / 5) * 0.65, 0.15], selected ? 1 : 0.4);
    }
  },
};

const renderer = new WebGLRenderer();
const pointer = { x: 0, y: 0 };
const still = matchMedia('(prefers-reduced-motion: reduce)');

const views = [...document.querySelectorAll('[data-ascii]')].map(element => {
  const cols = Number(element.dataset.cols);
  const rows = Number(element.dataset.rows);
  const scene = new Scene();
  const group = new Group();
  models[element.dataset.ascii](group);
  const light = new DirectionalLight(0xffffff, 3);
  light.position.set(0, 1, 5);
  scene.add(group, light, new AmbientLight(0xffffff, 0.1));
  const camera = new PerspectiveCamera(35, cols / rows * CELL_RATIO, 0.1, 50);
  camera.position.z = 6;
  return { element, cols, rows, scene, group, camera, visible: false, target: new WebGLRenderTarget(cols, rows), pixels: new Uint8Array(cols * rows * 4) };
});

function draw(view, time) {
  const { cols, rows, pixels, group } = view;
  group.rotation.set(Math.sin(time * 0.6) * 0.12 + pointer.y * 0.25, Math.sin(time * 0.8) * 0.55 + pointer.x * 0.35, 0);
  renderer.setRenderTarget(view.target);
  renderer.render(view.scene, view.camera);
  renderer.readRenderTargetPixels(view.target, 0, 0, cols, rows, pixels);
  let text = '';
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const light = Math.sqrt(pixels[i] / 255);
      text += RAMP[Math.round(light * (RAMP.length - 1))];
    }
    text += '\n';
  }
  view.element.textContent = text;
}

let frame = 0;
let last = 0;
function loop(now) {
  frame = requestAnimationFrame(loop);
  if (now - last < FRAME) return;
  last = now;
  for (const view of views) if (view.visible) draw(view, now / 1000);
}
function sync() {
  cancelAnimationFrame(frame);
  if (still.matches) views.forEach(view => draw(view, 0.7));
  else if (views.some(view => view.visible)) frame = requestAnimationFrame(loop);
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) views.find(view => view.element === entry.target).visible = entry.isIntersecting;
  sync();
});
views.forEach(view => observer.observe(view.element));
still.addEventListener('change', sync);
addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  pointer.x = event.clientX / innerWidth * 2 - 1;
  pointer.y = event.clientY / innerHeight * 2 - 1;
}, { passive: true });
