import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// --- Escena, Cámara y Renderer ---
const scene = new THREE.Scene();
const dustColor = new THREE.Color(0xc87d4b);
scene.fog = new THREE.FogExp2(dustColor, 0.0085);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  1200
);
camera.position.set(0, 7.5, 26);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 5;
controls.maxDistance = 110;
controls.target.set(0, 2.2, -10);
controls.update();

// --- Cielo color caramelo con polvo y brillo solar ---
const sunDir = new THREE.Vector3(-0.55, 0.22, -0.8).normalize();

const skyGeo = new THREE.SphereGeometry(500, 48, 32);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    uSunDir: { value: sunDir },
    uZenithColor: { value: new THREE.Color(0x6e3b26) },
    uMidColor: { value: new THREE.Color(0xb86b3a) },
    uHorizonColor: { value: new THREE.Color(0xe2a067) },
    uSunColor: { value: new THREE.Color(0xfff0d4) },
  },
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 uSunDir;
    uniform vec3 uZenithColor;
    uniform vec3 uMidColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uSunColor;
    varying vec3 vWorldPos;
    void main() {
      vec3 dir = normalize(vWorldPos);
      float h = clamp(dir.y, 0.0, 1.0);
      vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
      col = mix(col, uZenithColor, smoothstep(0.25, 0.85, h));

      float sunDot = max(dot(dir, uSunDir), 0.0);
      col += uSunColor * pow(sunDot, 16.0) * 0.35;
      col += uSunColor * pow(sunDot, 220.0) * 1.1;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
scene.add(new THREE.Mesh(skyGeo, skyMat));

// --- Sol de tarde ---
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(5.5, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xfff7e6, fog: false })
);
sunMesh.position.copy(sunDir).multiplyScalar(380);
scene.add(sunMesh);

// --- Iluminación cálida y sombras suaves ---
const hemiLight = new THREE.HemisphereLight(0xe59d66, 0x5c2916, 0.65);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffcfa0, 2.6);
sunLight.position.copy(sunDir).multiplyScalar(90);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 220;
const d = 65;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// --- Función de altura del terreno (dunas marcianas) ---
function getTerrainHeight(x, z) {
  const dune1 = Math.sin(x * 0.055 + Math.cos(z * 0.04) * 1.4) * 2.4;
  const dune2 = Math.sin(z * 0.08 - x * 0.03) * 1.5;
  const ripple = Math.sin(x * 0.35 + z * 0.25) * 0.14;
  const ridge = Math.abs(Math.sin(x * 0.03 + z * 0.025)) * 2.2;
  const crater = -Math.exp(-((x - 12) ** 2 + (z + 28) ** 2) / 180) * 3.2;
  return dune1 + dune2 + ripple + ridge + crater;
}

// --- Terreno de Marte ---
const terrainSize = 260;
const terrainSegs = 200;
const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
terrainGeo.rotateX(-Math.PI / 2);

const posAttr = terrainGeo.attributes.position;
const colors = [];
const cLow = new THREE.Color(0x7c331a);
const cMid = new THREE.Color(0xb2532b);
const cHigh = new THREE.Color(0xd27a46);
const tmpColor = new THREE.Color();

for (let i = 0; i < posAttr.count; i++) {
  const x = posAttr.getX(i);
  const z = posAttr.getZ(i);
  const y = getTerrainHeight(x, z);
  posAttr.setY(i, y);

  const t = THREE.MathUtils.clamp((y + 2.5) / 7.5, 0, 1);
  if (t < 0.5) {
    tmpColor.lerpColors(cLow, cMid, t * 2);
  } else {
    tmpColor.lerpColors(cMid, cHigh, (t - 0.5) * 2);
  }
  colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
}
terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
terrainGeo.computeVertexNormals();

const terrainMat = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.94,
  metalness: 0.02,
});
const terrain = new THREE.Mesh(terrainGeo, terrainMat);
terrain.receiveShadow = true;
scene.add(terrain);

// --- Rocas marcianas ---
function createRockGeometry(seed) {
  const geo = new THREE.DodecahedronGeometry(1, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i);
    const vy = p.getY(i);
    const vz = p.getZ(i);
    const n = 0.78 + 0.35 * Math.sin(vx * 3.1 + seed) * Math.cos(vz * 2.7 - seed);
    p.setXYZ(i, vx * n, vy * n * 0.72, vz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

const rockMat = new THREE.MeshStandardMaterial({
  color: 0x6b3220,
  roughness: 0.9,
  metalness: 0.05,
});

const rockGeos = [createRockGeometry(1.1), createRockGeometry(4.7), createRockGeometry(9.3)];
let rng = 42;
const rand = () => {
  rng = (rng * 16807) % 2147483647;
  return (rng - 1) / 2147483646;
};

for (let i = 0; i < 110; i++) {
  const x = (rand() - 0.5) * 140;
  const z = (rand() - 0.5) * 140 - 10;
  if (Math.hypot(x, z - 20) < 6) continue;

  const scale = 0.25 + Math.pow(rand(), 2.2) * 2.6;
  const rock = new THREE.Mesh(rockGeos[i % rockGeos.length], rockMat);
  const y = getTerrainHeight(x, z);
  rock.position.set(x, y + scale * 0.28, z);
  rock.rotation.set(rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5);
  rock.scale.set(scale * (0.9 + rand() * 0.4), scale * (0.6 + rand() * 0.5), scale * (0.9 + rand() * 0.4));
  rock.castShadow = true;
  rock.receiveShadow = true;
  scene.add(rock);
}

// --- Las dos lunas de Marte: Fobos y Deimos ---
const phobosGeo = new THREE.DodecahedronGeometry(4.8, 1);
const phobosPos = phobosGeo.attributes.position;
for (let i = 0; i < phobosPos.count; i++) {
  phobosPos.setX(i, phobosPos.getX(i) * 1.25);
  phobosPos.setY(i, phobosPos.getY(i) * 0.88);
}
phobosGeo.computeVertexNormals();
const phobos = new THREE.Mesh(
  phobosGeo,
  new THREE.MeshStandardMaterial({
    color: 0xd8c3b4,
    emissive: 0x3a261c,
    emissiveIntensity: 0.45,
    roughness: 0.9,
    fog: false,
  })
);
phobos.position.set(55, 78, -190);
scene.add(phobos);

const deimos = new THREE.Mesh(
  new THREE.DodecahedronGeometry(2.1, 1),
  new THREE.MeshStandardMaterial({
    color: 0xe6d6c8,
    emissive: 0x453024,
    emissiveIntensity: 0.5,
    roughness: 0.88,
    fog: false,
  })
);
deimos.position.set(-85, 86, -230);
scene.add(deimos);

// --- Partículas de polvo marciano ---
const dustCount = 900;
const dustPositions = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPositions[i * 3] = (rand() - 0.5) * 120;
  dustPositions[i * 3 + 1] = rand() * 18 + 0.5;
  dustPositions[i * 3 + 2] = (rand() - 0.5) * 120;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
const dustMat = new THREE.PointsMaterial({
  color: 0xf2b885,
  size: 0.18,
  transparent: true,
  opacity: 0.45,
  depthWrite: false,
});
const dustParticles = new THREE.Points(dustGeo, dustMat);
scene.add(dustParticles);

// --- Resize ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animación ---
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  const p = dustGeo.attributes.position;
  for (let i = 0; i < dustCount; i++) {
    let x = p.getX(i) + dt * 1.4;
    if (x > 60) x = -60;
    p.setX(i, x);
  }
  p.needsUpdate = true;

  phobos.rotation.y += dt * 0.04;
  deimos.rotation.y += dt * 0.02;

  controls.update();
  renderer.render(scene, camera);
}
animate();
