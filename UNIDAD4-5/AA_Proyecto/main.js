import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import foto1Url from './foto1.jpg';
import foto2Url from './foto2.jpg';

// ============================================================================
// 1. CONFIGURACIÓN DE ESCENA, CÁMARA Y RENDERIZADOR
// ============================================================================
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16221c);
scene.fog = new THREE.FogExp2(0x16221c, 0.015);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 150);
camera.position.set(0, 2.2, 16);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// ============================================================================
// 2. GENERADOR PROCEDURAL DE TEXTURAS PBR (PIEDRA CALIZA, JADE, MADERA, ORO)
// ============================================================================
function createStoneTexture(baseHex, veinHex, repeat = 4) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = veinHex;
  ctx.lineWidth = 3;
  const rows = 4;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offset = (r % 2) * 128;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJadeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#047857');
  grad.addColorStop(0.5, '#10b981');
  grad.addColorStop(1, '#065f46');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(167, 243, 208, ${Math.random() * 0.25})`;
    ctx.lineWidth = 1 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 256, Math.random() * 256);
    ctx.bezierCurveTo(100, 50, 150, 200, Math.random() * 256, Math.random() * 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c3419';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(25,12,4,0.28)' : 'rgba(145,86,42,0.22)';
    ctx.fillRect(0, y, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const stoneFloorTex = createStoneTexture('#b5aa96', '#7d7362', 8);
const stoneWallTex = createStoneTexture('#cbbda6', '#8c7f6a', 5);
const pyramidStoneTex = createStoneTexture('#c4b49a', '#6e624f', 3);
const monolithStoneTex = createStoneTexture('#9c8974', '#524436', 4);
const jadeTex = createJadeTexture();
const woodTex = createWoodTexture();

const matFloor = new THREE.MeshStandardMaterial({ map: stoneFloorTex, roughness: 0.38, metalness: 0.12 });
const matWall = new THREE.MeshStandardMaterial({ map: stoneWallTex, roughness: 0.85, metalness: 0.04 });
const matPyramid = new THREE.MeshStandardMaterial({ map: pyramidStoneTex, roughness: 0.82, metalness: 0.06 });
const matMonolith = new THREE.MeshStandardMaterial({ map: monolithStoneTex, roughness: 0.88, metalness: 0.05 });
const matJade = new THREE.MeshPhysicalMaterial({
  map: jadeTex,
  roughness: 0.18,
  metalness: 0.1,
  clearcoat: 0.85,
  clearcoatRoughness: 0.12
});
const matWood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48, metalness: 0.1 });
const matGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.88 });
const matWroughtIron = new THREE.MeshStandardMaterial({ color: 0x181c1e, roughness: 0.35, metalness: 0.85 });
const matGlass = new THREE.MeshPhysicalMaterial({
  color: 0xa7f3d0,
  transparent: true,
  opacity: 0.28,
  roughness: 0.08,
  metalness: 0.05,
  transmission: 0.55
});
const matStucco = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.65 });
const matTerracotta = new THREE.MeshStandardMaterial({ color: 0xb93829, roughness: 0.55 });
const matDarkDoor = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
const matDarkStone = new THREE.MeshStandardMaterial({ color: 0x1c2421, roughness: 0.75, metalness: 0.1 });

// Material invisible válido para Raycaster (visible = true con opacity = 0)
const matInvisibleHit = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false
});

// ============================================================================
// 3. ILUMINACIÓN MIXTA
// ============================================================================
let isCeremonialMode = false;

const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x26382f, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff0d4, 1.55);
sunLight.position.set(10, 26, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 70;
const d = 28;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0008;
sunLight.shadow.normalBias = 0.035;
scene.add(sunLight);

function createStationSpot(x, y, z, targetX, targetY, targetZ, color = 0xffd280, intensity = 38) {
  const spot = new THREE.SpotLight(color, intensity, 24, Math.PI / 5, 0.55, 1.4);
  spot.position.set(x, y, z);
  spot.target.position.set(targetX, targetY, targetZ);
  spot.castShadow = true;
  spot.shadow.bias = -0.0006;
  spot.shadow.normalBias = 0.02;
  scene.add(spot);
  scene.add(spot.target);
  return spot;
}

const spotEntrance = createStationSpot(0, 7.5, 11.5, 0, 2.2, 8.2, 0xfff3d6, 30);
const spotDoor = createStationSpot(0, 7.2, 13.5, 0, 3.2, 19.0, 0xffe4a3, 42);
const spotStation1 = createStationSpot(-11, 8.5, 1.5, -11, 2.0, -2.5, 0xffd180, 48);
const spotStation2 = createStationSpot(0, 8.5, -6.5, 0, 2.2, -11.5, 0x6ee7b7, 52);
const spotStation3 = createStationSpot(11, 8.5, 1.5, 11, 2.5, -2.5, 0xfbbf24, 48);

// ============================================================================
// 4. ARQUITECTURA DEL PABELLÓN MUSEOGRÁFICO
// ============================================================================
const museumGroup = new THREE.Group();
scene.add(museumGroup);

const floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.5, 38), matFloor);
floor.position.y = -0.25;
floor.receiveShadow = true;
museumGroup.add(floor);

function createWall(w, h, d, x, y, z) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matWall);
  wall.position.set(x, y, z);
  wall.receiveShadow = true;
  museumGroup.add(wall);

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.45, d + 0.3), matPyramid);
  frieze.position.set(x, h + 0.2, z);
  museumGroup.add(frieze);
}

createWall(36, 9, 0.8, 0, 4.5, -18.5);
createWall(36, 9, 0.8, 0, 4.5, 19.5);
createWall(0.8, 9, 38, -17.8, 4.5, 0.5);
createWall(0.8, 9, 38, 17.8, 4.5, 0.5);

const pillarCoords = [
  [-6.5, 4.5], [-6.5, -6.5],
  [6.5, 4.5],  [6.5, -6.5]
];
pillarCoords.forEach(([px, pz]) => {
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 8.6, 20), matWall);
  col.position.set(px, 4.3, pz);
  col.castShadow = true;
  col.receiveShadow = true;
  museumGroup.add(col);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 1.3), matPyramid);
  cap.position.set(px, 8.75, pz);
  museumGroup.add(cap);
});

const sconceMat = new THREE.MeshStandardMaterial({
  color: 0xfff3c4,
  emissive: 0xffb703,
  emissiveIntensity: 1.6,
  roughness: 0.2
});

pillarCoords.forEach(([px, pz]) => {
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, 0.55), matWood);
  bracket.position.set(px, 3.6, pz + (pz > 0 ? -0.45 : 0.45));
  museumGroup.add(bracket);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), sconceMat);
  globe.position.set(px, 3.85, pz + (pz > 0 ? -0.68 : 0.68));
  museumGroup.add(globe);

  const colLight = new THREE.PointLight(0xffd166, 4.5, 11, 1.6);
  colLight.position.copy(globe.position);
  museumGroup.add(colLight);
});

const ceilingHeight = 9.25;

const roofNorth = new THREE.Mesh(new THREE.BoxGeometry(36, 0.35, 12.5), matWall);
roofNorth.position.set(0, ceilingHeight, -12.5);
museumGroup.add(roofNorth);

const roofSouth = new THREE.Mesh(new THREE.BoxGeometry(36, 0.35, 12.5), matWall);
roofSouth.position.set(0, ceilingHeight, 13.5);
museumGroup.add(roofSouth);

const roofWest = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.35, 14), matWall);
roofWest.position.set(-12.25, ceilingHeight, 0.5);
museumGroup.add(roofWest);

const roofEast = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.35, 14), matWall);
roofEast.position.set(12.25, ceilingHeight, 0.5);
museumGroup.add(roofEast);

const skylightGlass = new THREE.Mesh(
  new THREE.PlaneGeometry(13.2, 13.8),
  new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.22,
    roughness: 0.1,
    metalness: 0.1
  })
);
skylightGlass.rotation.x = Math.PI / 2;
skylightGlass.position.set(0, ceilingHeight + 0.1, 0.5);
museumGroup.add(skylightGlass);

const frameBars = [
  { w: 13.6, d: 0.4, x: 0, z: -6.3 },
  { w: 13.6, d: 0.4, x: 0, z: 7.3 },
  { w: 0.4, d: 14.0, x: -6.6, z: 0.5 },
  { w: 0.4, d: 14.0, x: 6.6, z: 0.5 }
];
frameBars.forEach((b) => {
  const bar = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.45, b.d), matGold);
  bar.position.set(b.x, ceilingHeight - 0.1, b.z);
  museumGroup.add(bar);
});

for (let x = -15; x <= 15; x += 5) {
  const longBeam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 38), matWood);
  longBeam.position.set(x, ceilingHeight - 0.18, 0.5);
  museumGroup.add(longBeam);
}

for (let z = -16; z <= 17; z += 5.5) {
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(36, 0.42, 0.45), matWood);
  crossBeam.position.set(0, ceilingHeight - 0.18, z);
  museumGroup.add(crossBeam);
}

const ceilingLampHousingMat = new THREE.MeshStandardMaterial({ color: 0x181c1a, roughness: 0.4, metalness: 0.7 });
const ceilingLampLensMat = new THREE.MeshStandardMaterial({
  color: 0xfff8dc,
  emissive: 0xffd166,
  emissiveIntensity: 2.2,
  roughness: 0.15
});

const ceilingLampCoords = [
  [-11.5, -10.5], [0, -10.5], [11.5, -10.5],
  [-11.5, -2.5],              [11.5, -2.5],
  [-11.5, 4.5],               [11.5, 4.5],
  [-11.5, 11.5],  [0, 11.5],  [11.5, 11.5]
];

ceilingLampCoords.forEach(([lx, lz]) => {
  const lampGroup = new THREE.Group();
  lampGroup.position.set(lx, ceilingHeight - 0.38, lz);
  museumGroup.add(lampGroup);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 20), ceilingLampHousingMat);
  lampGroup.add(rim);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 20), ceilingLampLensMat);
  lens.position.y = -0.06;
  lampGroup.add(lens);
});

const westCeilingLight = new THREE.PointLight(0xffe6a3, 14, 22, 1.5);
westCeilingLight.position.set(-11.5, ceilingHeight - 0.8, 2);
scene.add(westCeilingLight);

const eastCeilingLight = new THREE.PointLight(0xffe6a3, 14, 22, 1.5);
eastCeilingLight.position.set(11.5, ceilingHeight - 0.8, 2);
scene.add(eastCeilingLight);

for (let x = -12.5; x <= 12.5; x += 5) {
  for (let z = -13.2; z <= 14.2; z += 5.5) {
    if (Math.abs(x) < 6.5 && z > -6.5 && z < 7.5) continue;

    const cofferRim = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 3.8), matGold);
    cofferRim.position.set(x, ceilingHeight - 0.22, z);
    museumGroup.add(cofferRim);

    const cofferCore = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 2.8), matPyramid);
    cofferCore.position.set(x, ceilingHeight - 0.24, z);
    museumGroup.add(cofferCore);

    const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.15, 8), matGold);
    rosette.position.set(x, ceilingHeight - 0.32, z);
    museumGroup.add(rosette);
  }
}

// ============================================================================
// 5. IDENTIDAD INSTITUCIONAL EN ESCENA (IMÁGENES EMPAQUETADAS POR VITE)
// ============================================================================
const fichaData = {
  alumno: 'Johan Emanuel Ruiz Dzidz',
  carrera: 'Ing. en Sistemas Computacionales',
  grupo: '3° Semestre · Grupo A (2026-2)',
  materia: 'Graficación',
  docente: 'MTI. Paloma Gongora Sabido'
};

const mamparaCanvas = document.createElement('canvas');
mamparaCanvas.width = 1024;
mamparaCanvas.height = 640;
const mamparaCtx = mamparaCanvas.getContext('2d');
const mamparaTex = new THREE.CanvasTexture(mamparaCanvas);
mamparaTex.colorSpace = THREE.SRGBColorSpace;

const imgFoto1 = new Image();
const imgFoto2 = new Image();
let foto1Ready = false;
let foto2Ready = false;

imgFoto1.onload = () => {
  foto1Ready = true;
  renderMamparaTexture();
};
imgFoto1.src = foto1Url;

imgFoto2.onload = () => {
  foto2Ready = true;
  renderMamparaTexture();
};
imgFoto2.src = foto2Url;

function renderMamparaTexture() {
  const ctx = mamparaCtx;
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#0f1f1a');
  bg.addColorStop(1, '#182c25');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 604);

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 960, 576);

  // Recuadro Izquierdo: foto1 (Logo del Tec)
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(58, 52, 118, 114, 14);
  ctx.fill();
  ctx.clip();
  if (foto1Ready) {
    ctx.drawImage(imgFoto1, 58, 52, 118, 114);
  } else {
    ctx.fillStyle = '#0f1f1a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TecNM', 117, 106);
    ctx.font = '13px sans-serif';
    ctx.fillText('ITFCP', 117, 128);
  }
  ctx.restore();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(58, 52, 118, 114, 14);
  ctx.stroke();

  // Recuadro Derecho: foto2 (Logo de la Carrera)
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(848, 52, 118, 114, 14);
  ctx.fill();
  ctx.clip();
  if (foto2Ready) {
    ctx.drawImage(imgFoto2, 848, 52, 118, 114);
  } else {
    ctx.fillStyle = '#d97706';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('</ISC>', 907, 106);
    ctx.font = '13px sans-serif';
    ctx.fillText('INGENIERÍA', 907, 128);
  }
  ctx.restore();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(848, 52, 118, 114, 14);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PROYECTO DE ASIGNATURA · ENTORNO VIRTUAL 3D', 512, 95);
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '20px sans-serif';
  ctx.fillText('Museo Virtual de Patrimonio Histórico y Arqueológico Maya', 512, 132);

  ctx.strokeStyle = 'rgba(251,191,36,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 188);
  ctx.lineTo(944, 188);
  ctx.stroke();

  ctx.textAlign = 'left';
  const rows = [
    ['ALUMNO:', fichaData.alumno],
    ['CARRERA:', fichaData.carrera],
    ['ASIGNATURA:', fichaData.materia],
    ['SEMESTRE Y GRUPO:', fichaData.grupo],
    ['DOCENTE:', fichaData.docente]
  ];

  let yPos = 255;
  rows.forEach(([label, val]) => {
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(label, 90, yPos);

    ctx.fillStyle = '#f9fafb';
    ctx.font = '24px sans-serif';
    ctx.fillText(val, 355, yPos);
    yPos += 72;
  });

  mamparaTex.needsUpdate = true;
}
renderMamparaTexture();

const mamparaGroup = new THREE.Group();
mamparaGroup.position.set(0, 0, 8.2);
scene.add(mamparaGroup);

const mamparaBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 0.8), matPyramid);
mamparaBase.position.y = 0.22;
mamparaBase.castShadow = true;
mamparaGroup.add(mamparaBase);

const mamparaFrame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.1, 0.22), matWood);
mamparaFrame.position.y = 1.95;
mamparaFrame.castShadow = true;
mamparaGroup.add(mamparaFrame);

const mamparaBoard = new THREE.Mesh(
  new THREE.PlaneGeometry(4.55, 2.85),
  new THREE.MeshStandardMaterial({ map: mamparaTex, roughness: 0.35 })
);
mamparaBoard.position.set(0, 1.95, 0.12);
mamparaGroup.add(mamparaBoard);

// ============================================================================
// 5B. PORTAL MONUMENTAL DE ENTRADA (MURO SUR)
// ============================================================================
const portalGroup = new THREE.Group();
portalGroup.position.set(0, 0, 19.05);
portalGroup.rotation.y = Math.PI;
scene.add(portalGroup);

[-2.65, 2.65].forEach((cx) => {
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 0.95), matPyramid);
  pedestal.position.set(cx, 0.45, 0.15);
  pedestal.castShadow = true;
  portalGroup.add(pedestal);

  for (let r = 0; r < 11; r++) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.44, 24), matStucco);
    drum.position.set(cx, 1.15 + r * 0.48, 0.15);
    drum.castShadow = true;
    portalGroup.add(drum);
  }

  const capital = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.4, 0.95), matPyramid);
  capital.position.set(cx, 6.45, 0.15);
  portalGroup.add(capital);
});

const archGroup = new THREE.Group();
archGroup.position.set(0, 5.1, 0.08);
portalGroup.add(archGroup);

const archRadius = 2.05;
const numVoussoirs = 13;
for (let i = 0; i <= numVoussoirs; i++) {
  const angle = (i / numVoussoirs) * Math.PI;
  const isKeystone = i === Math.floor(numVoussoirs / 2);
  const blockW = isKeystone ? 0.55 : 0.42;
  const blockH = isKeystone ? 0.72 : 0.52;

  const stone = new THREE.Mesh(new THREE.BoxGeometry(blockW, blockH, 0.42), isKeystone ? matPyramid : matStucco);
  stone.position.set(Math.cos(angle) * archRadius, Math.sin(angle) * archRadius, 0);
  stone.rotation.z = angle - Math.PI / 2;
  stone.castShadow = true;
  archGroup.add(stone);
}

[-1.45, 1.45].forEach((sx, i) => {
  const reliefBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.35), matStucco);
  reliefBody.position.set(sx, 6.65, 0.22);
  reliefBody.rotation.z = i === 0 ? -0.35 : 0.35;
  portalGroup.add(reliefBody);

  const reliefBust = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), matPyramid);
  reliefBust.position.set(sx * 0.75, 6.95, 0.28);
  portalGroup.add(reliefBust);
});

const portalCornice = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 0.9), matPyramid);
portalCornice.position.set(0, 7.45, 0.18);
portalCornice.castShadow = true;
portalGroup.add(portalCornice);

const tympanumWood = new THREE.Mesh(
  new THREE.CylinderGeometry(1.85, 1.85, 0.18, 28, 1, false, 0, Math.PI),
  matWood
);
tympanumWood.rotation.z = Math.PI / 2;
tympanumWood.rotation.y = Math.PI / 2;
tympanumWood.position.set(0, 5.1, 0.04);
portalGroup.add(tympanumWood);

const tympanumGrille = new THREE.Mesh(
  new THREE.CylinderGeometry(1.72, 1.72, 0.22, 24, 1, false, 0, Math.PI),
  matWroughtIron
);
tympanumGrille.rotation.z = Math.PI / 2;
tympanumGrille.rotation.y = Math.PI / 2;
tympanumGrille.position.set(0, 5.1, 0.08);
portalGroup.add(tympanumGrille);

const crestMedallion = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 12, 24), matGold);
crestMedallion.position.set(0, 5.75, 0.18);
portalGroup.add(crestMedallion);

const transomBeam = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.48, 0.32), matWood);
transomBeam.position.set(0, 4.95, 0.12);
portalGroup.add(transomBeam);

[-1.02, 1.02].forEach((dx, sideIdx) => {
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.98, 4.7, 0.22), matWood);
  leaf.position.set(dx, 2.35, 0.08);
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  portalGroup.add(leaf);

  [3.65, 2.45, 1.15].forEach((py, pIdx) => {
    const panelH = pIdx === 1 ? 0.72 : 1.15;
    const ironPanel = new THREE.Mesh(new THREE.BoxGeometry(1.05, panelH, 0.25), matWroughtIron);
    ironPanel.position.set(dx, py, 0.09);
    portalGroup.add(ironPanel);

    const frameBorder = new THREE.Mesh(new THREE.BoxGeometry(1.18, panelH + 0.12, 0.24), matGold);
    frameBorder.position.set(dx, py, 0.085);
    portalGroup.add(frameBorder);
  });

  for (let sy = 0.35; sy <= 4.45; sy += 0.34) {
    [-0.78, 0.78].forEach((sx) => {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), matWroughtIron);
      stud.position.set(dx + sx, sy, 0.2);
      portalGroup.add(stud);
    });
  }

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.16), matWroughtIron);
  handle.position.set(dx + (sideIdx === 0 ? 0.78 : -0.78), 1.85, 0.24);
  portalGroup.add(handle);
});

// ============================================================================
// 6. OBJETOS INTERACTIVOS (REGISTRO COMPLETO POR GRUPO/MONUMENTO)
// ============================================================================
const interactiveObjects = [];
const animatedObjects = [];

function registerInteractive(targetObj, info) {
  targetObj.userData.interactive = info;
  targetObj.traverse((child) => {
    if (child.isMesh) {
      child.userData.interactive = info;
      interactiveObjects.push(child);
    }
  });
}

registerInteractive(portalGroup, {
  type: 'cedula',
  tag: 'ACCESO PRINCIPAL · PORTAL DEL PABELLÓN',
  title: 'Portón Monumental de Madera Tallada y Herrería',
  period: 'Arquitectura Museográfica Neoclásica · Entrada Sur',
  desc: 'Acceso principal al pabellón de exhibición conformado por doble hoja de madera de cedro con paneles de hierro forjado, jambas almohadilladas y tímpano semicircular.',
  extra: 'Punto de inicio del recorrido por las salas de cultura maya.'
});

// ----------------------------------------------------------------------------
// ESCULTURA MONUMENTAL CENTRAL: ESTELA GIGANTE DEL GOBERNANTE MAYA CON LUCES
// ----------------------------------------------------------------------------
const centralMonolithGroup = new THREE.Group();
centralMonolithGroup.position.set(0, 0, -1.5);
scene.add(centralMonolithGroup);

const monoStep1 = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.35, 0.35, 8), matDarkStone);
monoStep1.position.y = 0.175;
monoStep1.receiveShadow = true;
centralMonolithGroup.add(monoStep1);

const monoStep2 = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.45, 8), matPyramid);
monoStep2.position.y = 0.575;
monoStep2.castShadow = true;
monoStep2.receiveShadow = true;
centralMonolithGroup.add(monoStep2);

const monoGoldTrim = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.07, 8), matGold);
monoGoldTrim.position.y = 0.81;
centralMonolithGroup.add(monoGoldTrim);

const monolithCore = new THREE.Mesh(new THREE.BoxGeometry(1.85, 5.4, 1.35), matMonolith);
monolithCore.position.y = 3.5;
monolithCore.castShadow = true;
monolithCore.receiveShadow = true;
centralMonolithGroup.add(monolithCore);

for (let row = 0; row < 4; row++) {
  for (let col = -1; col <= 1; col++) {
    const glyphBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.24), matPyramid);
    glyphBlock.position.set(col * 0.48, 1.35 + row * 0.42, 0.68);
    glyphBlock.castShadow = true;
    centralMonolithGroup.add(glyphBlock);
  }
}

const beltBand = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.32, 1.48), matPyramid);
beltBand.position.set(0, 2.95, 0.05);
centralMonolithGroup.add(beltBand);

[-0.55, 0, 0.55].forEach((bx) => {
  const maskBelt = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), matJade);
  maskBelt.position.set(bx, 2.95, 0.78);
  centralMonolithGroup.add(maskBelt);
});

const chestRelief = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 0.38), matMonolith);
chestRelief.position.set(0, 3.65, 0.68);
chestRelief.castShadow = true;
centralMonolithGroup.add(chestRelief);

const ceremonialBar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.65, 16), matPyramid);
ceremonialBar.rotation.z = Math.PI / 2;
ceremonialBar.position.set(0, 3.58, 0.88);
ceremonialBar.castShadow = true;
centralMonolithGroup.add(ceremonialBar);

[-0.82, 0.82].forEach((sx) => {
  const serpentJaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.34), matJade);
  serpentJaw.position.set(sx, 3.62, 0.92);
  centralMonolithGroup.add(serpentJaw);
});

[1, -1].forEach((dir) => {
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, 4.55, dir * 0.72);
  if (dir === -1) faceGroup.rotation.y = Math.PI;
  centralMonolithGroup.add(faceGroup);

  const headSculpt = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.38, 0.78, 20), matPyramid);
  headSculpt.castShadow = true;
  faceGroup.add(headSculpt);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), matMonolith);
  nose.position.set(0, 0.02, 0.42);
  faceGroup.add(nose);

  [-0.16, 0.16].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), matMonolith);
    eye.position.set(ex, 0.12, 0.38);
    faceGroup.add(eye);

    const earspool = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 10, 20), matJade);
    earspool.position.set(ex * 3.1, -0.02, 0.12);
    faceGroup.add(earspool);
  });

  for (let t = 0; t < 4; t++) {
    const tier = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68 + t * 0.12, 0.56 + t * 0.1, 0.16, 20),
      t % 2 === 0 ? matPyramid : matMonolith
    );
    tier.position.set(0, 0.46 + t * 0.15, -0.06);
    tier.castShadow = true;
    faceGroup.add(tier);
  }
});

const crownCrest = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.95, 1.55), matPyramid);
crownCrest.position.set(0, 6.25, 0);
crownCrest.castShadow = true;
centralMonolithGroup.add(crownCrest);

[-0.85, 0, 0.85].forEach((vx, idx) => {
  const volute = new THREE.Mesh(
    new THREE.TorusGeometry(idx === 1 ? 0.36 : 0.28, 0.11, 12, 20),
    idx === 1 ? matGold : matMonolith
  );
  volute.position.set(vx, 6.75, 0);
  centralMonolithGroup.add(volute);
});

const uplightAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
uplightAngles.forEach((ang) => {
  const lx = Math.cos(ang) * 2.05;
  const lz = Math.sin(ang) * 2.05;

  const fixtureGroup = new THREE.Group();
  fixtureGroup.position.set(lx, 0.84, lz);
  fixtureGroup.lookAt(0, 4.5, 0);
  centralMonolithGroup.add(fixtureGroup);

  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 16), ceilingLampHousingMat);
  housing.rotation.x = Math.PI / 2;
  fixtureGroup.add(housing);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), ceilingLampLensMat);
  lens.position.z = 0.15;
  fixtureGroup.add(lens);

  const upSpot = new THREE.SpotLight(0xffcf70, 58, 14, Math.PI / 4.2, 0.55, 1.2);
  upSpot.position.set(lx, 0.98, lz);
  upSpot.target.position.set(0, 4.8, 0);
  upSpot.castShadow = true;
  upSpot.shadow.bias = -0.0006;
  centralMonolithGroup.add(upSpot);
  centralMonolithGroup.add(upSpot.target);
});

registerInteractive(centralMonolithGroup, {
  type: 'cedula',
  tag: 'PIEZA CENTRAL MONUMENTAL · ESCULTURA MAYA',
  title: 'Estela Monolítica del Gobernante Waxaklajuun Ub’aah K’awiil',
  period: 'Período Clásico Tardío (731 d.C.) · Estilo Escultórico de Copán',
  desc: 'Escultura monumental de más de 6 metros de altura tallada en alto relieve. Representa al gobernante sosteniendo sobre su pecho la barra ceremonial de serpiente bicéfala, ataviado con orejeras de jadeíta, cinturón de máscaras rituales y un elaborado tocado celestial.',
  extra: 'Iluminada desde su base mediante 4 reflectores rasantes para resaltar la profundidad del relieve.'
});

function createRoomBanner(text, x, y, z, rotY = 0) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#13241e';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 74);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.9, 0.14),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 })
  );
  banner.position.set(x, y, z);
  banner.rotation.y = rotY;
  scene.add(banner);
}

// ----------------------------------------------------------------------------
// CUADROS MURALES CON ILUSTRACIONES MAYAS
// ----------------------------------------------------------------------------
function createWallMural(title, subtitle, accentColor, artType, x, y, z, rotY) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#172621');
  grad.addColorStop(1, '#0f1916');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 356);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 460, 332);

  ctx.save();
  if (artType === 'pyramid') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(385, 112, 26, 0, Math.PI * 2);
    ctx.fill();

    for (let step = 0; step < 5; step++) {
      const w = 230 - step * 32;
      const h = 22;
      const sx = 256 - w / 2;
      const sy = 248 - step * 22;
      ctx.fillStyle = step % 2 === 0 ? '#d6c7b2' : '#b93829';
      ctx.fillRect(sx, sy, w, h);
    }
    ctx.fillStyle = '#f3ead8';
    ctx.fillRect(222, 134, 68, 26);
    ctx.fillStyle = '#111827';
    ctx.fillRect(246, 142, 20, 18);
    ctx.fillStyle = '#e5dccb';
    ctx.beginPath();
    ctx.moveTo(234, 160);
    ctx.lineTo(278, 160);
    ctx.lineTo(298, 270);
    ctx.lineTo(214, 270);
    ctx.closePath();
    ctx.fill();
  } else if (artType === 'codex') {
    ctx.fillStyle = '#e8dcc5';
    ctx.fillRect(110, 82, 292, 198);
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 4;
    ctx.strokeRect(110, 82, 292, 198);

    for (let col = 0; col < 3; col++) {
      const gx = 135 + col * 88;
      ctx.strokeStyle = '#b93829';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx, 98, 66, 54);
      ctx.beginPath();
      ctx.arc(gx + 33, 125, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#065f46';
      ctx.fillRect(gx + 10, 174, 46, 9);
      ctx.fillRect(gx + 10, 190, 46, 9);
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(gx + 16 + d * 17, 218, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#b45309';
      ctx.fillRect(gx + 14, 236, 38, 28);
    }
  } else if (artType === 'zero') {
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(256, 165, 92, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#172621';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(170, 165);
    ctx.lineTo(342, 165);
    ctx.stroke();

    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(256 + k * 28, 122);
      ctx.lineTo(256 + k * 22, 165);
      ctx.stroke();
    }

    ctx.fillStyle = '#34d399';
    ctx.fillRect(186, 234, 140, 12);
    ctx.beginPath();
    ctx.arc(216, 264, 8, 0, Math.PI * 2);
    ctx.arc(256, 264, 8, 0, Math.PI * 2);
    ctx.arc(296, 264, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (artType === 'observatory') {
    ctx.fillStyle = '#fde68a';
    [[140, 110], [185, 92], [330, 102], [375, 124]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#c4b49a';
    ctx.fillRect(156, 232, 200, 32);
    ctx.fillStyle = '#f3ead8';
    ctx.fillRect(202, 168, 108, 64);
    ctx.fillStyle = '#b93829';
    ctx.beginPath();
    ctx.arc(256, 168, 54, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(226, 184, 14, 24);
    ctx.fillRect(272, 184, 14, 24);
  }
  ctx.restore();

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 56);

  ctx.fillStyle = '#e5e7eb';
  ctx.font = '18px sans-serif';
  ctx.fillText(subtitle, 256, 326);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.7, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4 })
  );
  frame.position.set(x, y, z);
  frame.rotation.y = rotY;
  scene.add(frame);

  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(3.35, 2.45),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 })
  );
  art.position.set(0, 0, 0.07);
  frame.add(art);

  registerInteractive(frame, {
    type: 'cedula',
    tag: 'INFOGRAFÍA MURAL · PATRIMONIO MAYA',
    title: title,
    period: subtitle,
    desc: `Panel ilustrativo de sala dedicado a ${title.toLowerCase()}, mostrando la iconografía y los registros históricos de la civilización maya.`,
    extra: 'Ilustración museográfica de referencia en muro.'
  });
}

createWallMural('CÓDICE DE DRESDE', 'Tablas Astronómicas y Eclipses', '#fbbf24', 'codex', -17.3, 3.2, 11.8, Math.PI / 2);
createWallMural('RUTA PUUC Y CHICHÉN ITZÁ', 'Urbanismo y Orientación Solar', '#34d399', 'pyramid', -17.3, 3.2, -11.5, Math.PI / 2);
createWallMural('NUMERACIÓN VIGESIMAL', 'El Cero Posicional Maya', '#fbbf24', 'zero', 17.3, 3.2, 11.8, -Math.PI / 2);
createWallMural('OBSERVATORIO EL CARACOL', 'Ciclos Sinódicos de Venus', '#34d399', 'observatory', 17.3, 3.2, -11.5, -Math.PI / 2);

[[-15.5, -16], [15.5, -16], [-15.5, 16.5], [15.5, 16.5]].forEach(([px, pz]) => {
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.5, 0.75, 16), matPyramid);
  planter.position.set(px, 0.37, pz);
  planter.castShadow = true;
  scene.add(planter);

  const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), matJade);
  foliage.position.set(px, 1.15, pz);
  foliage.castShadow = true;
  scene.add(foliage);
});

// ----------------------------------------------------------------------------
// VITRINAS PANORÁMICAS MUSEOGRÁFICAS CON DEMOSTRACIONES A ESCALA
// ----------------------------------------------------------------------------
function createPanoramicVitrine(config) {
  const { x, z, rotY, title, subtitle, bgAccent, interactiveInfo, buildPieces } = config;

  const vitrineGroup = new THREE.Group();
  vitrineGroup.position.set(x, 0, z);
  vitrineGroup.rotation.y = rotY;
  scene.add(vitrineGroup);

  const width = 8.4;
  const height = 2.6;
  const depth = 1.15;
  const baseH = 0.95;

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, baseH, depth), matDarkStone);
  base.position.y = baseH / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  vitrineGroup.add(base);

  const floorDeck = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.3, 0.08, depth - 0.25),
    new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.6 })
  );
  floorDeck.position.set(0, baseH + 0.04, 0.05);
  floorDeck.receiveShadow = true;
  vitrineGroup.add(floorDeck);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(width, 0.38, depth), matDarkStone);
  canopy.position.y = baseH + height + 0.19;
  canopy.castShadow = true;
  vitrineGroup.add(canopy);

  [-2.8, 0, 2.8].forEach((lx) => {
    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
    );
    bulb.position.set(lx, baseH + height - 0.01, 0.1);
    vitrineGroup.add(bulb);
  });

  const internalLight = new THREE.PointLight(0xffe599, 5.5, 6.5, 1.5);
  internalLight.position.set(0, baseH + height - 0.25, 0.2);
  vitrineGroup.add(internalLight);

  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#151e1b';
  ctx.fillRect(0, 0, 1024, 384);

  ctx.fillStyle = bgAccent;
  ctx.fillRect(40, 42, 290, 300);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(title, 62, 95);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '17px sans-serif';
  ctx.fillText(subtitle, 62, 132);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  for (let l = 0; l < 6; l++) {
    ctx.fillRect(62, 168 + l * 22, 230 - (l % 2) * 35, 8);
  }

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(365, 42, 615, 300);
  ctx.beginPath();
  ctx.arc(672, 192, 95, 0, Math.PI * 2);
  ctx.stroke();

  const backTex = new THREE.CanvasTexture(c);
  backTex.colorSpace = THREE.SRGBColorSpace;

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.2, height),
    new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.45 })
  );
  backWall.position.set(0, baseH + height / 2, -depth / 2 + 0.08);
  vitrineGroup.add(backWall);

  [-width / 2 + 0.04, -width / 6, width / 6, width / 2 - 0.04].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, height, 0.06), matDarkStone);
    post.position.set(px, baseH + height / 2, depth / 2 - 0.04);
    vitrineGroup.add(post);
  });

  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.1, height), matGlass);
  frontGlass.position.set(0, baseH + height / 2, depth / 2 - 0.02);
  vitrineGroup.add(frontGlass);

  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, baseH + 0.08, 0.08);
  vitrineGroup.add(stageGroup);
  buildPieces(stageGroup);

  registerInteractive(vitrineGroup, interactiveInfo);
}

createPanoramicVitrine({
  x: -16.8,
  z: 4.5,
  rotY: Math.PI / 2,
  title: 'URBANISMO MAYA',
  subtitle: 'Maquetas a Escala 1:100',
  bgAccent: '#065f46',
  interactiveInfo: {
    type: 'cedula',
    tag: 'SALA DE MAQUETAS · ARQUITECTURA A ESCALA',
    title: 'Conjunto Urbano Maya: Juego de Pelota, Arco Falso y Observatorio',
    period: 'Período Clásico · Tierras Bajas y Zona Puuc',
    desc: 'Demostración a escala de tres elementos clave de las ciudades mayas: la cancha del Juego de Pelota (Pok-ta-Pok) con sus anillos laterales, el arco corbelado (bóveda maya) y el observatorio astronómico circular.',
    extra: 'Escala museográfica: 1:100 · Reconstrucción arquitectónica.'
  },
  buildPieces: (stage) => {
    const ballCourt = new THREE.Group();
    ballCourt.position.set(-2.5, 0, 0);
    stage.add(ballCourt);

    [-0.55, 0.55].forEach((bx) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 1.8), matPyramid);
      wall.position.set(bx, 0.275, 0);
      ballCourt.add(wall);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 10, 20), matGold);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(bx > 0 ? bx - 0.2 : bx + 0.2, 0.42, 0);
      ballCourt.add(ring);
    });

    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, 0);
    stage.add(archGroup);

    const pedArch = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.7), matDarkStone);
    pedArch.position.y = 0.09;
    archGroup.add(pedArch);

    [-0.48, 0.48].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.75, 0.45), matStucco);
      pillar.position.set(px, 0.55, 0);
      archGroup.add(pillar);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.28, 0.52), matTerracotta);
    lintel.position.y = 1.05;
    archGroup.add(lintel);

    const obsGroup = new THREE.Group();
    obsGroup.position.set(2.5, 0, 0);
    stage.add(obsGroup);

    const obsBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 1.4), matPyramid);
    obsBase.position.y = 0.175;
    obsGroup.add(obsBase);

    const obsTower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.65, 20), matStucco);
    obsTower.position.y = 0.67;
    obsGroup.add(obsTower);

    const obsDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      matTerracotta
    );
    obsDome.position.y = 0.98;
    obsGroup.add(obsDome);
  }
});

createPanoramicVitrine({
  x: 16.8,
  z: 4.5,
  rotY: -Math.PI / 2,
  title: 'ARTE Y CERÁMICA',
  subtitle: 'Piezas Rituales y Ofrendas',
  bgAccent: '#92400e',
  interactiveInfo: {
    type: 'cedula',
    tag: 'SALA DE ARTE PREHISPÁNICO · COLECCIÓN RITUAL',
    title: 'Cerámica Policromada, Incensarios y Figurillas Ceremoniales',
    period: 'Período Clásico Tardío (600 - 900 d.C.) · Región Maya',
    desc: 'Exhibición de piezas rituales a escala: vasijas ceremoniales engobadas para cacao, incensarios efigie utilizados para quemar resina de copal y figurillas antropomorfas con tocados de jadeíta.',
    extra: 'Materiales: Barro cocido con pigmentos minerales, jadeíta y oro.'
  },
  buildPieces: (stage) => {
    const offsets = [-3.0, -1.5, 0, 1.5, 3.0];
    offsets.forEach((ox, idx) => {
      const subH = 0.22 + (idx % 2) * 0.14;
      const subPed = new THREE.Mesh(new THREE.BoxGeometry(0.95, subH, 0.65), matDarkStone);
      subPed.position.set(ox, subH / 2, 0);
      stage.add(subPed);

      if (idx === 0 || idx === 4) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 20), matTerracotta);
        pot.position.set(ox, subH + 0.21, 0);
        stage.add(pot);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 20), matGold);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(ox, subH + 0.42, 0);
        stage.add(rim);
      } else if (idx === 1 || idx === 3) {
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.48, 16), matPyramid);
        torso.position.set(ox, subH + 0.24, 0);
        stage.add(torso);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), matJade);
        head.position.set(ox, subH + 0.56, 0);
        stage.add(head);

        const plume = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), matGold);
        plume.position.set(ox, subH + 0.72, 0);
        stage.add(plume);
      } else {
        const baseCen = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.52, 20), matStucco);
        baseCen.position.set(ox, subH + 0.26, 0);
        stage.add(baseCen);

        const jadeMedallion = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 12, 24), matJade);
        jadeMedallion.position.set(ox, subH + 0.28, 0.28);
        stage.add(jadeMedallion);
      }
    });
  }
});

// ----------------------------------------------------------------------------
// ESTACIÓN 1 (IZQUIERDA): TEMPLO DE KUKULCÁN POLICROMADO
// ----------------------------------------------------------------------------
createRoomBanner('ESTACIÓN 1 · ARQUITECTURA MAYA', -11.5, 5.2, -7.8, 0);

const station1Group = new THREE.Group();
station1Group.position.set(-11.5, 0, -2.5);
scene.add(station1Group);

const ped1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.85, 5.6), matWall);
ped1.position.y = 0.425;
ped1.castShadow = true;
ped1.receiveShadow = true;
station1Group.add(ped1);

const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.08, 5.7), matGold);
pedTrim.position.y = 0.86;
station1Group.add(pedTrim);

const pyramidGroup = new THREE.Group();
pyramidGroup.position.y = 0.9;
station1Group.add(pyramidGroup);

const numBodies = 7;
for (let i = 0; i < numBodies; i++) {
  const size = 4.6 - i * 0.42;
  const bodyH = 0.24;
  const yPos = i * bodyH + bodyH / 2;

  const step = new THREE.Mesh(new THREE.BoxGeometry(size, bodyH, size), matStucco);
  step.position.y = yPos;
  step.castShadow = true;
  step.receiveShadow = true;
  pyramidGroup.add(step);

  const panel = new THREE.Mesh(new THREE.BoxGeometry(size + 0.03, bodyH * 0.52, size + 0.03), matTerracotta);
  panel.position.y = yPos;
  pyramidGroup.add(panel);
}

const topPyramidY = numBodies * 0.24;

const stairConfigs = [
  { x: 0, z: 1.38, rotY: 0 },
  { x: 0, z: -1.38, rotY: Math.PI },
  { x: 1.38, z: 0, rotY: Math.PI / 2 },
  { x: -1.38, z: 0, rotY: -Math.PI / 2 }
];

stairConfigs.forEach((sc, idx) => {
  const stairGroup = new THREE.Group();
  stairGroup.position.set(sc.x, topPyramidY / 2, sc.z);
  stairGroup.rotation.y = sc.rotY;
  pyramidGroup.add(stairGroup);

  const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.25, 0.22), matStucco);
  ramp.rotation.x = -0.76;
  ramp.castShadow = true;
  stairGroup.add(ramp);

  [-0.48, 0.48].forEach((ax) => {
    const alfarda = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.32, 0.28), matPyramid);
    alfarda.position.x = ax;
    alfarda.rotation.x = -0.76;
    stairGroup.add(alfarda);

    if (idx === 0) {
      const snakeHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.34), matJade);
      snakeHead.position.set(ax, -topPyramidY / 2 + 0.12, 0.92);
      snakeHead.castShadow = true;
      stairGroup.add(snakeHead);

      const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.18), matTerracotta);
      tongue.position.set(ax, -topPyramidY / 2 + 0.08, 1.12);
      stairGroup.add(tongue);
    }
  });
});

const templeTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.62, 1.35), matStucco);
templeTop.position.y = topPyramidY + 0.31;
templeTop.castShadow = true;
pyramidGroup.add(templeTop);

const templeBelt = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 1.42), matTerracotta);
templeBelt.position.y = topPyramidY + 0.38;
pyramidGroup.add(templeBelt);

const templeRoof = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 1.45), matTerracotta);
templeRoof.position.y = topPyramidY + 0.62;
pyramidGroup.add(templeRoof);

const doorway = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.08), matDarkDoor);
doorway.position.set(0, topPyramidY + 0.18, 0.66);
pyramidGroup.add(doorway);

registerInteractive(station1Group, {
  type: 'cedula',
  tag: 'ESTACIÓN 1 · ARQUITECTURA PATRIMONIAL',
  title: 'Templo de Kukulcán (Basamento Policromado)',
  period: 'Período Posclásico Temprano · Península de Yucatán',
  desc: 'Maqueta arquitectónica con acabados originales en estuco crema y tableros rojo terracota, cuatro escalinatas monumentales con alfardas y cabezas esculpidas de la serpiente emplumada (Kukulcán) en la base.',
  extra: 'Fenómeno arqueoastronómico: Descenso de luz y sombra durante los equinoccios.'
});

// ----------------------------------------------------------------------------
// ESTACIÓN 2 (FONDO CENTRAL): ARTE LAPIDARIO Y DISCO CEREMONIAL DE JADE
// ----------------------------------------------------------------------------
createRoomBanner('ESTACIÓN 2 · ARTE LAPIDARIO Y JADE', 0, 5.4, -17.8, 0);

const station2Group = new THREE.Group();
station2Group.position.set(0, 0, -12.2);
scene.add(station2Group);

const vitrineBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.85, 1.1, 8), matWall);
vitrineBase.position.y = 0.55;
vitrineBase.castShadow = true;
vitrineBase.receiveShadow = true;
station2Group.add(vitrineBase);

const glassDome = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.3, 24), matGlass);
glassDome.position.y = 2.25;
station2Group.add(glassDome);

const maskGroup = new THREE.Group();
maskGroup.position.y = 2.15;
station2Group.add(maskGroup);

const mainDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 36), matJade);
mainDisc.rotation.x = Math.PI / 2;
mainDisc.castShadow = true;
maskGroup.add(mainDisc);

const goldOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.06, 16, 36), matGold);
maskGroup.add(goldOuterRing);

const sunCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.22, 24), matGold);
sunCenter.rotation.x = Math.PI / 2;
maskGroup.add(sunCenter);

for (let i = 0; i < 8; i++) {
  const angle = (i * Math.PI * 2) / 8;
  const ray = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), matGold);
  ray.position.set(Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, 0);
  ray.rotation.z = angle - Math.PI / 2;
  maskGroup.add(ray);
}

animatedObjects.push({ mesh: maskGroup, type: 'floatSpin', baseY: 2.15, speed: 1.2 });

let vitrineOpen = false;
const jadeStationInfo = {
  type: 'vitrine',
  toggle: () => {
    vitrineOpen = !vitrineOpen;
  },
  tag: 'ESTACIÓN 2 · PIEZA MAESTRA DE JADEÍTA',
  title: 'Disco Ceremonial Maya de Jade (Kinich Ahau)',
  period: 'Período Clásico (600 - 900 d.C.) · Tierras Bajas Mayas',
  desc: 'Pectoral y disco ritual tallado en jadeíta verde esmeralda con incrustaciones de oro y ocho rayos cardinales que simbolizan el rumbo del sol y los cuatro puntos del cosmos maya. (Haz clic para abrir/cerrar la urna protectora).',
  extra: 'Interacción activa: La urna de cristal se eleva para permitir la inspección detallada.'
};

registerInteractive(vitrineBase, jadeStationInfo);
registerInteractive(glassDome, jadeStationInfo);
registerInteractive(maskGroup, jadeStationInfo);

[-3.4, 3.4].forEach((sx, idx) => {
  const stela = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.1, 0.36), matPyramid);
  stela.position.set(sx, 1.55, -0.6);
  stela.castShadow = true;
  stela.receiveShadow = true;
  station2Group.add(stela);

  registerInteractive(stela, {
    type: 'cedula',
    tag: `ESTACIÓN 2 · EPIGRAFÍA MAYA (ESTELA 0${idx + 1})`,
    title: idx === 0 ? 'Estela Dinástica del Gobernante' : 'Estela de Crónica Calendarica',
    period: 'Clásico Tardío · Escritura Jeroglífica Maya',
    desc: 'Monolito de piedra caliza tallado en bajorrelieve con glifos emblemáticos que registran entronizaciones, alianzas políticas y fechas de Cuenta Larga.',
    extra: 'Sistema de escritura logosilábico con más de 800 signos catalogados.'
  });
});

// ----------------------------------------------------------------------------
// ESTACIÓN 3 (DERECHA): ASTRONOMÍA, CÓDICES Y CALENDARIO TZOLK'IN
// ----------------------------------------------------------------------------
createRoomBanner('ESTACIÓN 3 · ASTRONOMÍA Y CALENDARIO', 11.5, 5.2, -7.8, 0);

const station3Group = new THREE.Group();
station3Group.position.set(11.5, 0, -2.5);
scene.add(station3Group);

const astroBase = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.7, 24), matWall);
astroBase.position.y = 0.35;
astroBase.receiveShadow = true;
station3Group.add(astroBase);

const calendarGroup = new THREE.Group();
calendarGroup.position.y = 2.65;
station3Group.add(calendarGroup);

const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 16, 48), matGold);
outerRing.castShadow = true;
calendarGroup.add(outerRing);

const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.11, 16, 36), matJade);
calendarGroup.add(innerRing);

const coreSun = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), matGold);
calendarGroup.add(coreSun);

for (let i = 0; i < 20; i++) {
  const theta = (i / 20) * Math.PI * 2;
  const glyph = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.22), matPyramid);
  glyph.position.set(Math.cos(theta) * 1.45, Math.sin(theta) * 1.45, 0);
  glyph.rotation.z = theta;
  calendarGroup.add(glyph);
}

animatedObjects.push({
  mesh: outerRing,
  inner: innerRing,
  core: coreSun,
  type: 'calendarMechanism'
});

registerInteractive(station3Group, {
  type: 'cedula',
  tag: 'ESTACIÓN 3 · ARQUEOASTRONOMÍA Y MATEMÁTICAS',
  title: 'Rueda Calendárica (Tzolk\'in de 260 días y Haab\' de 365 días)',
  period: 'Sistema Matemático Vigesimal · Uso del Cero Posicional',
  desc: 'Los astrónomos mayas calcularon con exactitud los ciclos sinódicos de Venus (584 días), los eclipses lunares y el año trópico mediante el engranaje de los calendarios ritual y solar.',
  extra: 'La rueda externa y el anillo interno giran en proporciones matemáticas continuas.'
});

// ----------------------------------------------------------------------------
// NPCS HUMANOS CON IA DE EXPLORACIÓN, PENSAMIENTO FLOTANTE E INTERACCIÓN
// ----------------------------------------------------------------------------
function createThoughtBubble(name, role, initialThought) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 170;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(thoughtText) {
    ctx.clearRect(0, 0, 512, 170);

    ctx.fillStyle = 'rgba(13, 25, 21, 0.92)';
    ctx.beginPath();
    ctx.roundRect(16, 10, 480, 122, 24);
    ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = 'rgba(13, 25, 21, 0.92)';
    ctx.beginPath();
    ctx.arc(256, 144, 8, 0, Math.PI * 2);
    ctx.arc(256, 160, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${name} · ${role}`, 256, 44);

    ctx.fillStyle = '#f9fafb';
    ctx.font = '19px sans-serif';
    ctx.fillText(thoughtText, 256, 82);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'italic 15px sans-serif';
    ctx.fillText('Haz clic para conversar / consultar nota', 256, 114);

    tex.needsUpdate = true;
  }

  draw(initialThought);

  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(2.35, 0.78, 1);
  return { sprite, updateText: draw };
}

const gltfLoader = new GLTFLoader();
const XBOT_URL = 'https://threejs.org/examples/models/gltf/Xbot.glb';

const npcProfiles = [
  {
    name: 'Dra. Elena',
    role: 'Arqueóloga',
    skin: 0xdba982,
    shirt: 0x065f46,
    pants: 0x1f2937,
    hair: 0x271c19,
    hasGlasses: true,
    scale: 0.97,
    bio: 'Especialista en arquitectura monumental del Posclásico Maya. Supervisa la conservación de la maqueta policromada del Templo de Kukulcán y la Estela Central.',
    route: [
      { pos: new THREE.Vector3(-4.2, 0, 0.5), look: new THREE.Vector3(0, 3.2, -1.5), thought: '🗿 Admirando los relieves de la Estela Central...' },
      { pos: new THREE.Vector3(-8.2, 0, 1.5), look: new THREE.Vector3(-11.5, 1.5, -2.5), thought: '💭 Analizando los 7 cuerpos de Kukulcán...' },
      { pos: new THREE.Vector3(-14.2, 0, 4.5), look: new THREE.Vector3(-16.8, 1.5, 4.5), thought: '📐 Verificando escala 1:100 del Juego de Pelota' }
    ]
  },
  {
    name: 'Carlos M.',
    role: 'Guía del Museo',
    skin: 0xc68b59,
    shirt: 0x1d4ed8,
    pants: 0x1e293b,
    hair: 0x171717,
    hasGlasses: false,
    scale: 1.03,
    bio: 'Guía certificado del pabellón histórico. Orienta a los visitantes desde el portón de acceso principal hacia la ficha técnica y el monolito central.',
    route: [
      { pos: new THREE.Vector3(-2.6, 0, 11.4), look: new THREE.Vector3(0, 1.8, 8.2), thought: '📋 Revisando la ficha técnica del proyecto...' },
      { pos: new THREE.Vector3(2.8, 0, 14.5), look: new THREE.Vector3(0, 2.5, 19.0), thought: '🚪 Verificando acceso del Portal Monumental' },
      { pos: new THREE.Vector3(3.8, 0, 2.2), look: new THREE.Vector3(0, 3.0, -1.5), thought: '✨ Explicando el simbolismo de la Estela Central' }
    ]
  },
  {
    name: 'Mtro. Julián',
    role: 'Restaurador',
    skin: 0xe0ac69,
    shirt: 0xb45309,
    pants: 0x292524,
    hair: 0x3f3f46,
    hasGlasses: true,
    scale: 1.0,
    bio: 'Encargado de conservación de piezas de jadeíta, cerámica policromada e incensarios ceremoniales del período Clásico.',
    route: [
      { pos: new THREE.Vector3(2.4, 0, -8.4), look: new THREE.Vector3(0, 2.0, -12.2), thought: '💎 Inspeccionando el brillo del Disco de Jade...' },
      { pos: new THREE.Vector3(14.0, 0, 4.5), look: new THREE.Vector3(16.8, 1.5, 4.5), thought: '🏺 Revisando humedad de las vasijas de cacao' },
      { pos: new THREE.Vector3(3.8, 0, -8.8), look: new THREE.Vector3(3.4, 1.5, -12.8), thought: '🔍 Evaluando relieves de la Estela 02...' }
    ]
  },
  {
    name: 'Sofía R.',
    role: 'Astrónoma',
    skin: 0xdba982,
    shirt: 0x6d28d9,
    pants: 0x18181b,
    hair: 0x451a03,
    hasGlasses: false,
    scale: 0.96,
    bio: 'Investigadora de arqueoastronomía maya. Estudia la sincronización matemática entre el Tzolk’in de 260 días y el Haab’ de 365 días.',
    route: [
      { pos: new THREE.Vector3(8.4, 0, 1.6), look: new THREE.Vector3(11.5, 2.4, -2.5), thought: '🌌 Calculando ciclos sinódicos de Venus...' },
      { pos: new THREE.Vector3(4.2, 0, -3.5), look: new THREE.Vector3(0, 3.5, -1.5), thought: '🔦 Revisando reflectores de la Estela Central' },
      { pos: new THREE.Vector3(8.6, 0, -5.2), look: new THREE.Vector3(11.5, 2.4, -2.5), thought: '⚙️ Analizando engranaje del calendario solar' }
    ]
  }
];

gltfLoader.load(
  XBOT_URL,
  (gltf) => {
    const baseModel = gltf.scene;
    const animations = gltf.animations;

    npcProfiles.forEach((npc, idx) => {
      const bot = SkeletonUtils.clone(baseModel);
      const startNode = npc.route[0];
      bot.position.copy(startNode.pos);
      bot.scale.setScalar(npc.scale);
      bot.lookAt(startNode.look.x, 0, startNode.look.z);
      scene.add(bot);

      bot.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.material = child.material.clone();

          if (child.name.includes('Joints')) {
            child.visible = false;
          } else {
            child.material.color.setHex(npc.skin);
            child.material.roughness = 0.62;
            child.material.metalness = 0.02;
          }
        }
      });

      const chestBone = bot.getObjectByName('mixamorigSpine2');
      if (chestBone) {
        const shirtMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.165, 0.145, 0.34, 18),
          new THREE.MeshStandardMaterial({ color: npc.shirt, roughness: 0.75 })
        );
        shirtMesh.position.set(0, 0.04, 0.01);
        shirtMesh.scale.set(1.18, 1.0, 0.85);
        shirtMesh.castShadow = true;
        chestBone.add(shirtMesh);

        const badge = new THREE.Mesh(
          new THREE.BoxGeometry(0.065, 0.085, 0.015),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35 })
        );
        badge.position.set(0.08, 0.11, 0.145);
        chestBone.add(badge);
      }

      const hipsBone = bot.getObjectByName('mixamorigHips');
      if (hipsBone) {
        const belt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.155, 0.165, 0.14, 18),
          new THREE.MeshStandardMaterial({ color: npc.pants, roughness: 0.8 })
        );
        belt.scale.set(1.15, 1, 0.88);
        hipsBone.add(belt);
      }

      ['mixamorigLeftUpLeg', 'mixamorigRightUpLeg'].forEach((boneName) => {
        const bone = bot.getObjectByName(boneName);
        if (bone) {
          const pantUpper = new THREE.Mesh(
            new THREE.CylinderGeometry(0.088, 0.072, 0.38, 14),
            new THREE.MeshStandardMaterial({ color: npc.pants, roughness: 0.8 })
          );
          pantUpper.position.y = 0.18;
          bone.add(pantUpper);
        }
      });

      ['mixamorigLeftLeg', 'mixamorigRightLeg'].forEach((boneName) => {
        const bone = bot.getObjectByName(boneName);
        if (bone) {
          const pantLower = new THREE.Mesh(
            new THREE.CylinderGeometry(0.068, 0.056, 0.38, 14),
            new THREE.MeshStandardMaterial({ color: npc.pants, roughness: 0.8 })
          );
          pantLower.position.y = 0.18;
          bone.add(pantLower);
        }
      });

      const headBone = bot.getObjectByName('mixamorigHead');
      if (headBone) {
        const hairMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.116, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
          new THREE.MeshStandardMaterial({ color: npc.hair, roughness: 0.88 })
        );
        hairMesh.position.set(0, 0.088, -0.012);
        headBone.add(hairMesh);

        if (npc.hasGlasses) {
          const glassFrame = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.032, 0.02),
            new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.3 })
          );
          glassFrame.position.set(0, 0.065, 0.105);
          headBone.add(glassFrame);
        }
      }

      const thoughtBubble = createThoughtBubble(npc.name, npc.role, startNode.thought);
      thoughtBubble.sprite.position.set(0, 2.28, 0);
      bot.add(thoughtBubble.sprite);

      const hitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 2.3, 12),
        matInvisibleHit
      );
      hitBox.position.y = 1.15;
      bot.add(hitBox);

      const npcState = {
        type: 'smartNPC',
        bot,
        npc,
        thoughtBubble,
        routeIdx: 0,
        mode: 'analyzing',
        timer: 3.5 + idx * 1.8,
        mixer: null,
        idleAction: null,
        walkAction: null,
        agreeAction: null,
        shakeAction: null,
        phase: idx * 1.5
      };

      const npcCedulaInfo = {
        type: 'cedula',
        tag: `PERSONAL DEL MUSEO · ${npc.role.toUpperCase()}`,
        title: `${npc.name} (${npc.role})`,
        period: 'Investigación y Curaduría Activa',
        get desc() {
          return `${npc.bio} — Estado actual: ${npc.route[npcState.routeIdx].thought}`;
        },
        extra: 'Puedes observar su recorrido autónomo por las distintas salas del museo.'
      };

      registerInteractive(hitBox, npcCedulaInfo);
      registerInteractive(thoughtBubble.sprite, npcCedulaInfo);

      const mixer = new THREE.AnimationMixer(bot);
      const idleClip = THREE.AnimationClip.findByName(animations, 'idle');
      const walkClip = THREE.AnimationClip.findByName(animations, 'walk');
      const agreeClip = THREE.AnimationClip.findByName(animations, 'agree');
      const shakeClip = THREE.AnimationClip.findByName(animations, 'headShake');

      if (idleClip) {
        npcState.idleAction = mixer.clipAction(idleClip);
        npcState.idleAction.play();
      }
      if (walkClip) {
        npcState.walkAction = mixer.clipAction(walkClip);
        npcState.walkAction.setEffectiveWeight(0);
        npcState.walkAction.play();
      }
      if (agreeClip) {
        THREE.AnimationUtils.makeClipAdditive(agreeClip);
        npcState.agreeAction = mixer.clipAction(agreeClip);
        npcState.agreeAction.setEffectiveWeight(0);
        npcState.agreeAction.play();
      }
      if (shakeClip) {
        THREE.AnimationUtils.makeClipAdditive(shakeClip);
        npcState.shakeAction = mixer.clipAction(shakeClip);
        npcState.shakeAction.setEffectiveWeight(0);
        npcState.shakeAction.play();
      }

      npcState.mixer = mixer;
      animatedObjects.push(npcState);
    });
  },
  undefined,
  (err) => {
    console.warn('No se pudo cargar Xbot.glb:', err);
  }
);

// ============================================================================
// 7. NAVEGACIÓN DUAL FLUIDA (CURSOR LIBRE + ARRASTRE PARA MIRAR + WASD)
// ============================================================================
const moveState = { forward: false, backward: false, left: false, right: false };
const velocity = new THREE.Vector3();
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();

let isDraggingLook = false;
let didDragMove = false;
let dragStartX = 0;
let dragStartY = 0;
let camYaw = 0;
let camPitch = 0;

document.addEventListener('keydown', (e) => {
  if (guidedTourActive) stopGuidedTour();
  switch (e.code) {
    case 'KeyW': case 'ArrowUp': moveState.forward = true; break;
    case 'KeyS': case 'ArrowDown': moveState.backward = true; break;
    case 'KeyA': case 'ArrowLeft': moveState.left = true; break;
    case 'KeyD': case 'ArrowRight': moveState.right = true; break;
  }
});

document.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'KeyW': case 'ArrowUp': moveState.forward = false; break;
    case 'KeyS': case 'ArrowDown': moveState.backward = false; break;
    case 'KeyA': case 'ArrowLeft': moveState.left = false; break;
    case 'KeyD': case 'ArrowRight': moveState.right = false; break;
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  isDraggingLook = true;
  didDragMove = false;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
});

window.addEventListener('mousemove', (e) => {
  mousePointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  mousePointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  if (isDraggingLook) {
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragMove = true;
      if (guidedTourActive) stopGuidedTour();
      targetTransition = null;
    }
    camYaw -= e.movementX * 0.0032;
    camPitch -= e.movementY * 0.0032;
    camPitch = THREE.MathUtils.clamp(camPitch, -Math.PI / 3, Math.PI / 3);
  }
});

window.addEventListener('mouseup', () => {
  isDraggingLook = false;
});

const waypoints = [
  { name: 'Entrada', pos: new THREE.Vector3(0, 2.2, 14.5), look: new THREE.Vector3(0, 2.0, 8.2) },
  { name: 'Estación 1', pos: new THREE.Vector3(-11.5, 2.5, 4.2), look: new THREE.Vector3(-11.5, 1.8, -2.5) },
  { name: 'Estación 2', pos: new THREE.Vector3(0, 2.4, -5.8), look: new THREE.Vector3(0, 2.1, -12.2) },
  { name: 'Estación 3', pos: new THREE.Vector3(11.5, 2.5, 4.2), look: new THREE.Vector3(11.5, 2.4, -2.5) }
];

let guidedTourActive = false;
let targetTransition = null;
let tourSegment = 0;
let tourProgress = 0;
const currentLookAt = new THREE.Vector3(0, 2.0, 8.2);

const btnTour = document.querySelector('#btn-tour');
const stationBtns = document.querySelectorAll('.station-btn');

function syncAnglesFromCamera() {
  const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
  camYaw = euler.y;
  camPitch = euler.x;
}

function setActiveStationUI(index) {
  stationBtns.forEach((b, i) => b.classList.toggle('active', i === index));
}

function startGuidedTour() {
  guidedTourActive = true;
  targetTransition = null;
  tourSegment = 0;
  tourProgress = 0;
  btnTour.textContent = '⏸ Detener Recorrido Guiado';
  btnTour.classList.add('active-tour');
}

function stopGuidedTour() {
  if (!guidedTourActive) return;
  guidedTourActive = false;
  syncAnglesFromCamera();
  btnTour.textContent = '▶ Iniciar Recorrido Guiado';
  btnTour.classList.remove('active-tour');
}

if (btnTour) {
  btnTour.addEventListener('click', () => {
    if (guidedTourActive) stopGuidedTour();
    else startGuidedTour();
  });
}

stationBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.station);
    stopGuidedTour();
    setActiveStationUI(idx);
    targetTransition = {
      startPos: camera.position.clone(),
      endPos: waypoints[idx].pos.clone(),
      endLook: waypoints[idx].look.clone(),
      alpha: 0
    };
  });
});

// ============================================================================
// 8. RAYCASTING DIRECTO CON UN SOLO CLIC (SIN BLOQUEO DE PUNTERO)
// ============================================================================
const raycaster = new THREE.Raycaster();
const mousePointer = new THREE.Vector2();
const hoverLabel = document.querySelector('#hover-label');
let hoveredObject = null;

canvas.addEventListener('click', () => {
  if (didDragMove) return;

  raycaster.setFromCamera(mousePointer, camera);
  const directHits = raycaster.intersectObjects(interactiveObjects, true);
  if (directHits.length > 0 && directHits[0].distance < 24) {
    handleObjectInteraction(directHits[0].object);
  }
});

function handleObjectInteraction(mesh) {
  const data = mesh.userData.interactive;
  if (!data) return;

  if (data.type === 'vitrine' && data.toggle) {
    data.toggle();
  }

  document.querySelector('#cedula-tag').textContent = data.tag;
  document.querySelector('#cedula-title').textContent = data.title;
  document.querySelector('#cedula-period').textContent = data.period;
  document.querySelector('#cedula-desc').textContent = data.desc;
  document.querySelector('#cedula-extra').textContent = data.extra;
  document.querySelector('#cedula-modal').classList.remove('hidden');
}

// ============================================================================
// 9. EVENTOS DE INTERFAZ (MODALES, ILUMINACIÓN Y TEXTO DE CONTROLES)
// ============================================================================
const closeCedulaBtn = document.querySelector('#close-cedula');
if (closeCedulaBtn) {
  closeCedulaBtn.addEventListener('click', () => {
    document.querySelector('#cedula-modal').classList.add('hidden');
  });
}

document.querySelectorAll('span, div, button').forEach((el) => {
  if (el.children.length === 0 && el.textContent.trim().includes('EVI 3D')) {
    el.remove();
  }
});
const btnFichaOld = document.querySelector('#btn-ficha');
if (btnFichaOld) btnFichaOld.remove();

const controlsHint = document.querySelector('#controls-hint');
if (controlsHint) {
  controlsHint.innerHTML = '<strong>Controles:</strong> Arrastra con clic para mirar · <strong>W A S D</strong> caminar · Clic directo en piezas y guías para interactuar.';
}

const btnLighting = document.querySelector('#btn-lighting');
if (btnLighting) {
  btnLighting.addEventListener('click', () => {
    isCeremonialMode = !isCeremonialMode;
    if (isCeremonialMode) {
      scene.background.setHex(0x09110e);
      scene.fog.color.setHex(0x09110e);
      hemiLight.intensity = 0.35;
      sunLight.intensity = 0.25;
      westCeilingLight.intensity = 5;
      eastCeilingLight.intensity = 5;
      spotStation1.intensity = 75;
      spotStation2.intensity = 85;
      spotStation3.intensity = 75;
    } else {
      scene.background.setHex(0x16221c);
      scene.fog.color.setHex(0x16221c);
      hemiLight.intensity = 1.05;
      sunLight.intensity = 1.55;
      westCeilingLight.intensity = 14;
      eastCeilingLight.intensity = 14;
      spotStation1.intensity = 48;
      spotStation2.intensity = 52;
      spotStation3.intensity = 48;
    }
  });
}

// ============================================================================
// 10. BUCLE DE ANIMACIÓN PRINCIPAL
// ============================================================================
const clock = new THREE.Clock();
const tempVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  const elapsed = clock.getElapsedTime();

  animatedObjects.forEach((item) => {
    if (item.type === 'floatSpin') {
      item.mesh.position.y = item.baseY + Math.sin(elapsed * item.speed) * 0.14;
      item.mesh.rotation.y = elapsed * 0.85;
    } else if (item.type === 'calendarMechanism') {
      item.mesh.rotation.z = elapsed * 0.35;
      item.inner.rotation.z = -elapsed * 0.55;
      item.core.rotation.y = elapsed * 1.1;
      item.core.rotation.x = Math.sin(elapsed) * 0.4;
    } else if (item.type === 'smartNPC') {
      item.mixer.update(delta);

      const currentNode = item.npc.route[item.routeIdx];

      if (item.mode === 'analyzing') {
        if (item.idleAction) item.idleAction.setEffectiveWeight(THREE.MathUtils.lerp(item.idleAction.getEffectiveWeight(), 1, delta * 4));
        if (item.walkAction) item.walkAction.setEffectiveWeight(THREE.MathUtils.lerp(item.walkAction.getEffectiveWeight(), 0, delta * 4));

        const cycle = Math.sin(elapsed * 0.85 + item.phase);
        if (item.agreeAction) item.agreeAction.setEffectiveWeight(Math.max(0, cycle) * 0.75);
        if (item.shakeAction) item.shakeAction.setEffectiveWeight(Math.max(0, -cycle) * 0.55);

        item.timer -= delta;
        if (item.timer <= 0) {
          item.routeIdx = (item.routeIdx + 1) % item.npc.route.length;
          item.mode = 'walking';
          item.thoughtBubble.updateText('🚶‍♂️ Explorando la siguiente exhibición...');
        }
      } else if (item.mode === 'walking') {
        if (item.idleAction) item.idleAction.setEffectiveWeight(THREE.MathUtils.lerp(item.idleAction.getEffectiveWeight(), 0, delta * 4));
        if (item.walkAction) item.walkAction.setEffectiveWeight(THREE.MathUtils.lerp(item.walkAction.getEffectiveWeight(), 1, delta * 4));
        if (item.agreeAction) item.agreeAction.setEffectiveWeight(0);
        if (item.shakeAction) item.shakeAction.setEffectiveWeight(0);

        const targetPos = currentNode.pos;
        tempVec.subVectors(targetPos, item.bot.position);
        tempVec.y = 0;
        const dist = tempVec.length();

        if (dist > 0.15) {
          tempVec.normalize();
          const speed = 1.25;
          item.bot.position.addScaledVector(tempVec, speed * delta);
          item.bot.lookAt(targetPos.x, 0, targetPos.z);
        } else {
          item.bot.position.copy(targetPos);
          item.bot.lookAt(currentNode.look.x, 0, currentNode.look.z);
          item.mode = 'analyzing';
          item.timer = 6.5 + (item.phase % 3);
          item.thoughtBubble.updateText(currentNode.thought);
        }
      }
    }
  });

  const targetGlassY = vitrineOpen ? 3.95 : 2.25;
  glassDome.position.y += (targetGlassY - glassDome.position.y) * 5 * delta;

  if (guidedTourActive) {
    const from = waypoints[tourSegment];
    const to = waypoints[(tourSegment + 1) % waypoints.length];
    tourProgress += delta * 0.16;

    const t = Math.min(tourProgress, 1);
    const smooth = t * t * (3 - 2 * t);

    camera.position.lerpVectors(from.pos, to.pos, smooth);
    currentLookAt.lerpVectors(from.look, to.look, smooth);
    camera.lookAt(currentLookAt);

    if (tourProgress >= 1) {
      tourProgress = 0;
      tourSegment = (tourSegment + 1) % waypoints.length;
      setActiveStationUI(tourSegment);
    }
  } else if (targetTransition) {
    targetTransition.alpha += delta * 1.4;
    const t = Math.min(targetTransition.alpha, 1);
    const smooth = t * t * (3 - 2 * t);
    camera.position.lerpVectors(targetTransition.startPos, targetTransition.endPos, smooth);
    currentLookAt.lerp(targetTransition.endLook, smooth);
    camera.lookAt(currentLookAt);
    if (t >= 1) {
      targetTransition = null;
      syncAnglesFromCamera();
    }
  } else {
    camera.rotation.y = camYaw;
    camera.rotation.x = camPitch;

    velocity.x -= velocity.x * 10.0 * delta;
    velocity.z -= velocity.z * 10.0 * delta;

    const moveZ = Number(moveState.forward) - Number(moveState.backward);
    const moveX = Number(moveState.right) - Number(moveState.left);

    if (moveZ !== 0 || moveX !== 0) {
      forwardVec.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
      rightVec.set(Math.cos(camYaw), 0, -Math.sin(camYaw));

      tempVec.set(0, 0, 0)
        .addScaledVector(forwardVec, moveZ)
        .addScaledVector(rightVec, moveX)
        .normalize();

      velocity.x += tempVec.x * 55.0 * delta;
      velocity.z += tempVec.z * 55.0 * delta;
    }

    camera.position.x += velocity.x * delta;
    camera.position.z += velocity.z * delta;

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -15.5, 15.5);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -16.8, 17.8);
    camera.position.y = 2.2;
  }

  raycaster.setFromCamera(mousePointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, true);
  if (hits.length > 0 && hits[0].distance < 24) {
    hoveredObject = hits[0].object;
    const info = hoveredObject.userData.interactive;
    if (hoverLabel) {
      hoverLabel.textContent = `🔍 ${info.title}`;
      hoverLabel.classList.remove('hidden');
    }
    document.body.style.cursor = 'pointer';
  } else {
    hoveredObject = null;
    if (hoverLabel) hoverLabel.classList.add('hidden');
    document.body.style.cursor = isDraggingLook ? 'grabbing' : 'grab';
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function hideLoader() {
  const fill = document.querySelector('#progress-fill');
  const loader = document.querySelector('#loader');
  if (!loader) return;
  if (fill) fill.style.width = '100%';
  setTimeout(() => {
    loader.classList.add('fade-out');
    setTimeout(() => loader.remove(), 600);
  }, 350);
}

if (document.readyState === 'complete') {
  hideLoader();
} else {
  window.addEventListener('load', hideLoader);
}

animate();
