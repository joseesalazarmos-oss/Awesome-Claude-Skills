// El Bosque Arcoíris: pradera, manzano, arbustos, flores, nubes y la manzana gigante.
import { THREE, V, M, mesh, ctex, hash } from './lib.js';
import { makePipo, makeLila } from './chars.js';

const PI = Math.PI;
const soft = (c, r = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });

function tree(parent, x, z, s = 1, fruit = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  mesh(new THREE.CylinderGeometry(.16, .24, 1.6, 16), soft(0x8a5a32), [0, .8, 0], null, g);
  const leaf = [soft(0x55b84a), soft(0x4aa843), soft(0x6cc95a)];
  for (const [px, py, pz, r, k] of [[0, 2.0, 0, .9, 0], [-.6, 1.7, .1, .6, 1], [.62, 1.75, -.05, .62, 2], [.1, 2.55, -.1, .6, 2], [-.2, 1.6, .5, .5, 1]]) mesh(new THREE.SphereGeometry(r, 28, 20), leaf[k], [px, py, pz], null, g);
  if (fruit) for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = .7 + hash(i) * .2; mesh(new THREE.SphereGeometry(.09, 14, 10), soft(0xe8353a, .4), [Math.cos(a) * rr * .9, 1.75 + hash(i + 3) * .8, Math.sin(a) * rr * .5 + .45], null, g); }
  return g;
}
function bush(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const m = soft(0x3f9e45);
  for (const [px, py, pz, r] of [[0, .35, 0, .45], [-.42, .28, .05, .34], [.42, .3, .02, .36], [.15, .55, -.05, .32], [-.2, .52, .1, .3]]) mesh(new THREE.SphereGeometry(r, 24, 18), m, [px, py, pz], null, g);
  for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(.05, 10, 8), soft(0xffd84a, .5), [-.5 + i * .2, .35 + hash(i) * .3, .35], null, g, false);
  return g;
}
function cloud(parent, x, y, z, s) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: .25 });
  for (const [px, py, r] of [[0, 0, 1], [1.1, -.2, .75], [-1.1, -.25, .7], [.5, .5, .7], [-.5, .4, .65]]) mesh(new THREE.SphereGeometry(r, 24, 16), m, [px, py, 0], null, g, false);
  return g;
}

// manzana gigante con dos mitades (para partirla)
export function makeApple() {
  const g = new THREE.Group();
  const red = new THREE.MeshPhysicalMaterial({ color: 0xe0262c, roughness: .25, clearcoat: 1, clearcoatRoughness: .1, sheen: .3 });
  const flesh = new THREE.MeshStandardMaterial({ color: 0xfff1c6, roughness: .6, side: THREE.DoubleSide });
  const halves = [];
  for (const s of [-1, 1]) {
    const h = new THREE.Group(); g.add(h);
    const skin = mesh(new THREE.SphereGeometry(.3, 40, 32, s < 0 ? PI / 2 : -PI / 2, PI), red, [0, 0, 0], [1.05, .95, 1], h);
    const cut = mesh(new THREE.CircleGeometry(.3, 40), flesh, [0, 0, 0], [.95, .9, 1], h);
    cut.rotation.y = s < 0 ? PI / 2 : -PI / 2;
    for (const [sy, sz] of [[.05, .03], [-.05, -.02]]) { const seed = mesh(new THREE.SphereGeometry(.022, 10, 8), soft(0x5a3015, .5), [0, sy, sz], [1, 1.6, 1], h, false); seed.position.x = s * .001; }
    halves.push(h);
  }
  // en la geometría de cada hemisferio, s<0 es la mitad x<0
  const stem = mesh(new THREE.CylinderGeometry(.018, .025, .14, 10), soft(0x6b3e1e), [0, .32, 0], null, g);
  stem.rotation.z = .2;
  const leaf = mesh(new THREE.SphereGeometry(.09, 16, 8), soft(0x4dbb3f, .5), [.08, .34, 0], [1, .25, .55], g);
  leaf.rotation.z = -.4;
  g.userData = { halves, stem, leaf };
  return g;
}

export function createWorld() {
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, .05, 200);
  // cielo
  const skyT = ctex(16, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fb8ff'); gr.addColorStop(.55, '#a9dcff'); gr.addColorStop(.8, '#fff3d6'); gr.addColorStop(1, '#ffe7b8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, toneMapped: false }), [0, 0, 0], null, root, false);
  // suelo
  const grassT = ctex(512, 512, (x, w, h) => { x.fillStyle = '#7ccf5a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${60 + hash(i) * 40},${150 + hash(i + 1) * 60},${50 + hash(i + 2) * 30},.5)`; x.fillRect(hash(i + 3) * w, hash(i + 4) * h, 2, 6 + hash(i + 5) * 8); } }, [18, 18]);
  const ground = mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: grassT, roughness: .95 }), [0, 0, 0], null, root);
  ground.rotation.x = -PI / 2;
  // colinas al fondo
  for (const [x, z, r, c] of [[-14, -26, 12, 0x8fd46a], [10, -30, 15, 0x7cc95d], [26, -22, 10, 0x95d977], [-30, -18, 11, 0x86d067]]) mesh(new THREE.SphereGeometry(r, 32, 16), soft(c), [x, -r * .55, z], null, root, false);
  // camino
  const pathT = ctex(64, 512, (x, w, h) => { x.fillStyle = '#e9cf98'; x.fillRect(0, 0, w, h); });
  const path = mesh(new THREE.PlaneGeometry(1.4, 30), new THREE.MeshStandardMaterial({ map: pathT, roughness: 1 }), [.4, .005, -8], null, root);
  path.rotation.x = -PI / 2; path.rotation.z = .15;
  // árboles
  const appleTree = tree(root, -1.9, -2.4, 1.15, true);
  tree(root, 3.4, -4.5, 1.3); tree(root, -5, -7, 1.6); tree(root, 6, -9, 1.8); tree(root, -8, -12, 2); tree(root, 1.5, -14, 2.1);
  const bushL = bush(root, 1.35, -.95, 1.0);   // Lila se esconde aquí
  bush(root, -3.5, .2, .9); bush(root, 4.2, -2.8, 1);
  // flores
  const cols = [0xff6b9a, 0xffd23f, 0xa66bff, 0xff8b3d, 0x5bc8ff, 0xffffff];
  for (let i = 0; i < 110; i++) {
    const a = hash(i) * PI * 2, r = 1.6 + hash(i + 50) * 9; const x = Math.cos(a) * r, z = Math.sin(a) * r - 1.5;
    if (Math.abs(x) < 1.2 && z > -1.5 && z < 2) continue;
    const f = new THREE.Group(); f.position.set(x, 0, z); root.add(f);
    mesh(new THREE.CylinderGeometry(.01, .012, .22, 6), soft(0x3c8f3a), [0, .11, 0], null, f, false);
    const c = cols[i % cols.length];
    for (let k = 0; k < 5; k++) { const pa = k / 5 * PI * 2; mesh(new THREE.SphereGeometry(.045, 10, 8), soft(c, .6), [Math.cos(pa) * .05, .23, Math.sin(pa) * .05], [1, .5, 1], f, false); }
    mesh(new THREE.SphereGeometry(.03, 10, 8), soft(0xffe066, .5), [0, .24, 0], null, f, false);
  }
  // nubes y sol
  const clouds = [cloud(root, -6, 9, -25, 1.6), cloud(root, 7, 11, -30, 2), cloud(root, 0, 13, -35, 1.4), cloud(root, -14, 12, -32, 1.8)];
  const sunM = new THREE.MeshBasicMaterial({ color: 0xfff2a8, toneMapped: false });
  mesh(new THREE.SphereGeometry(2.2, 32, 16), sunM, [12, 16, -45], null, root, false);
  // luces
  root.add(new THREE.HemisphereLight(0xcfeaff, 0x6fae4a, 1.3));
  const sun = new THREE.DirectionalLight(0xfff0d6, 2.6); sun.position.set(5, 9, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6; sun.shadow.bias = -.0005; sun.shadow.radius = 4;
  root.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xffe6f2, .7); fill.position.set(-4, 3, 5); root.add(fill);
  // personajes y manzana
  const Pipo = makePipo(); root.add(Pipo);
  const Lila = makeLila(); root.add(Lila);
  const apple = makeApple(); root.add(apple);
  // mariposas
  const butterflies = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group(); root.add(b);
    const wm = new THREE.MeshStandardMaterial({ color: [0xffb3d9, 0x9fd8ff, 0xffe27a][i], roughness: .6, side: THREE.DoubleSide });
    const wl = new THREE.Group(), wr = new THREE.Group(); b.add(wl, wr);
    mesh(new THREE.CircleGeometry(.09, 16), wm, [-.08, 0, 0], [1, .8, 1], wl, false).rotation.x = -PI / 2;
    mesh(new THREE.CircleGeometry(.09, 16), wm, [.08, 0, 0], [1, .8, 1], wr, false).rotation.x = -PI / 2;
    mesh(new THREE.CapsuleGeometry(.012, .08, 4, 6), soft(0x333333), [0, 0, 0], null, b, false).rotation.x = PI / 2;
    b.userData = { wl, wr, i }; butterflies.push(b);
  }
  function setCam(pos, look, fov = 40) { camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix(); }
  return { root, camera, setCam, Pipo, Lila, apple, bushL, appleTree, clouds, butterflies, sun };
}
