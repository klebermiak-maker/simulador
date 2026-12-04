import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  Boxes,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createContactShadowTexture,
  createStudioRenderer,
  detectSoftwareGl,
  disposeSceneResources,
} from '../../three/threeUtils';

export type SolidKey = 'cubo' | 'piramide' | 'cilindro' | 'cone' | 'esfera';

interface SolidMetadata {
  id: SolidKey;
  name: string;
  category: 'Poliedro' | 'Corpo Redondo';
  faces: string;
  edges: string;
  vertices: string;
  rolls: boolean;
  canExplode: boolean;
  examples: string;
  fact: string;
  accentHex: number;
}

const SOLIDS: SolidMetadata[] = [
  {
    id: 'cubo',
    name: 'Cubo',
    category: 'Poliedro',
    faces: '6 quadradas',
    edges: '12',
    vertices: '8',
    rolls: false,
    canExplode: true,
    examples: 'Dado de jogo, cubo mágico e caixa quadrada',
    fact: 'Todas as 6 faces do cubo são quadrados do mesmo tamanho. Como não tem partes curvas, ele não rola.',
    accentHex: 0x2563eb,
  },
  {
    id: 'piramide',
    name: 'Pirâmide de Base Quadrada',
    category: 'Poliedro',
    faces: '5 (1 quadrado + 4 triângulos)',
    edges: '8',
    vertices: '5',
    rolls: false,
    canExplode: true,
    examples: 'Pirâmides do Egito e telhado de cabana',
    fact: 'As 4 faces laterais triangulares sobem e se encontram em um único vértice lá no topo!',
    accentHex: 0xd97706,
  },
  {
    id: 'cilindro',
    name: 'Cilindro',
    category: 'Corpo Redondo',
    faces: '2 círculos + 1 lateral curva',
    edges: '0 retas',
    vertices: '0',
    rolls: true,
    canExplode: true,
    examples: 'Lata de suco, lápis, rolo de papel e tambor',
    fact: 'O cilindro tem duas bases circulares planas e uma superfície curva que permite que ele role de lado.',
    accentHex: 0x059669,
  },
  {
    id: 'cone',
    name: 'Cone',
    category: 'Corpo Redondo',
    faces: '1 círculo + 1 lateral curva',
    edges: '0 retas',
    vertices: '1 (vértice no topo)',
    rolls: true,
    canExplode: true,
    examples: 'Casquinha de sorvete, chapéu de festa e cone de trânsito',
    fact: 'O cone possui uma base circular plana, uma superfície lateral curva que rola e uma ponta chamada vértice.',
    accentHex: 0xe11d48,
  },
  {
    id: 'esfera',
    name: 'Esfera',
    category: 'Corpo Redondo',
    faces: '1 superfície curva',
    edges: '0',
    vertices: '0',
    rolls: true,
    canExplode: false,
    examples: 'Bola de futebol, bolinha de gude e planeta Terra',
    fact: 'A esfera é completamente arredondada em todas as direções, por isso rola facilmente para qualquer lado!',
    accentHex: 0x7c3aed,
  },
];

interface ExplodablePart {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

interface BuiltSolid {
  group: THREE.Group;
  bodyMaterials: THREE.MeshStandardMaterial[];
  edgeMaterials: THREE.LineBasicMaterial[];
  vertexGroup: THREE.Group;
  explodableParts: ExplodablePart[];
}

interface GeometrySolids3DProps {
  onExploreSolid: (solidId: SolidKey, inspectedFeature: boolean) => void;
}

const SCRATCH_CAM = new THREE.Vector3();
const SCRATCH_TARGET = new THREE.Vector3();

function createDraftingGridTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);

  // Grade milimetrada sutil estilo mesa de geometria escolar
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Círculos concêntricos de medição
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.22)';
  ctx.lineWidth = 2;
  [120, 196].forEach((r) => {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Marcação angular a cada 30°
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.lineWidth = 1.5;
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(rad) * 184, size / 2 + Math.sin(rad) * 184);
    ctx.lineTo(size / 2 + Math.cos(rad) * 204, size / 2 + Math.sin(rad) * 204);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function addVertexNodes(
  parent: THREE.Group,
  points: THREE.Vector3[],
  mat: THREE.MeshStandardMaterial
) {
  const geo = new THREE.SphereGeometry(0.115, 16, 16);
  points.forEach((p) => {
    const sphere = new THREE.Mesh(geo, mat);
    sphere.position.copy(p);
    parent.add(sphere);
  });
}

function buildCompositeSolid(meta: SolidMetadata): BuiltSolid {
  const group = new THREE.Group();
  const bodyMaterials: THREE.MeshStandardMaterial[] = [];
  const edgeMaterials: THREE.LineBasicMaterial[] = [];
  const explodableParts: ExplodablePart[] = [];

  const mainMat = new THREE.MeshStandardMaterial({
    color: meta.accentHex,
    roughness: 0.34,
    metalness: 0.08,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
  });
  bodyMaterials.push(mainMat);

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(meta.accentHex).offsetHSL(0.03, -0.05, 0.14),
    roughness: 0.42,
    metalness: 0.06,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
  });
  bodyMaterials.push(secondaryMat);

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.55,
  });
  edgeMaterials.push(edgeMat);

  const vertexMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.65,
  });

  const vertexGroup = new THREE.Group();
  group.add(vertexGroup);

  if (meta.id === 'cubo') {
    // 6 faces individuais com espessura (placas chanfradas) para permitir "Abrir Faces"
    const s = 1.9;
    const h = s / 2;
    const thickness = 0.09;
    const faceSpecs: { pos: [number, number, number]; rot: [number, number, number]; normal: [number, number, number] }[] = [
      { pos: [0, h, 0], rot: [Math.PI / 2, 0, 0], normal: [0, 1, 0] },
      { pos: [0, -h, 0], rot: [Math.PI / 2, 0, 0], normal: [0, -1, 0] },
      { pos: [0, 0, h], rot: [0, 0, 0], normal: [0, 0, 1] },
      { pos: [0, 0, -h], rot: [0, 0, 0], normal: [0, 0, -1] },
      { pos: [h, 0, 0], rot: [0, Math.PI / 2, 0], normal: [1, 0, 0] },
      { pos: [-h, 0, 0], rot: [0, Math.PI / 2, 0], normal: [-1, 0, 0] },
    ];

    faceSpecs.forEach((f, idx) => {
      const panelGeo = new THREE.BoxGeometry(s - 0.04, s - 0.04, thickness);
      const panel = new THREE.Mesh(panelGeo, idx % 2 === 0 ? mainMat : secondaryMat);
      panel.position.set(f.pos[0], f.pos[1] + h + 0.05, f.pos[2]);
      panel.rotation.set(f.rot[0], f.rot[1], f.rot[2]);
      panel.castShadow = true;
      panel.receiveShadow = true;

      const panelEdges = new THREE.LineSegments(new THREE.EdgesGeometry(panelGeo, 20), edgeMat);
      panel.add(panelEdges);
      group.add(panel);

      explodableParts.push({
        mesh: panel,
        basePos: panel.position.clone(),
        offset: new THREE.Vector3(f.normal[0], f.normal[1], f.normal[2]).multiplyScalar(0.68),
      });
    });

    // Estrutura de arestas completa no centro
    const cageGeo = new THREE.BoxGeometry(s, s, s);
    const cageLines = new THREE.LineSegments(new THREE.EdgesGeometry(cageGeo), edgeMat);
    cageLines.position.y = h + 0.05;
    group.add(cageLines);

    // 8 vértices exatos do cubo
    const cubeVertices: THREE.Vector3[] = [];
    [-h, h].forEach((x) => {
      [-h, h].forEach((y) => {
        [-h, h].forEach((z) => {
          cubeVertices.push(new THREE.Vector3(x, y + h + 0.05, z));
        });
      });
    });
    addVertexNodes(vertexGroup, cubeVertices, vertexMat);
  } else if (meta.id === 'piramide') {
    const baseHalf = 1.1;
    const height = 2.05;
    const y0 = 0.06;

    // Base quadrada
    const baseGeo = new THREE.BoxGeometry(baseHalf * 2, 0.08, baseHalf * 2);
    const baseMesh = new THREE.Mesh(baseGeo, secondaryMat);
    baseMesh.position.set(0, y0, 0);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    baseMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(baseGeo), edgeMat));
    group.add(baseMesh);
    explodableParts.push({
      mesh: baseMesh,
      basePos: baseMesh.position.clone(),
      offset: new THREE.Vector3(0, -0.35, 0),
    });

    // 4 faces triangulares separáveis
    const apex = new THREE.Vector3(0, y0 + height, 0);
    const corners = [
      new THREE.Vector3(-baseHalf, y0, baseHalf),
      new THREE.Vector3(baseHalf, y0, baseHalf),
      new THREE.Vector3(baseHalf, y0, -baseHalf),
      new THREE.Vector3(-baseHalf, y0, -baseHalf),
    ];

    for (let i = 0; i < 4; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 4];
      const triGeo = new THREE.BufferGeometry();
      triGeo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [a.x, a.y, a.z, b.x, b.y, b.z, apex.x, apex.y, apex.z],
          3
        )
      );
      triGeo.computeVertexNormals();
      const triMesh = new THREE.Mesh(triGeo, i % 2 === 0 ? mainMat : secondaryMat);
      triMesh.castShadow = true;
      triMesh.receiveShadow = true;
      triMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(triGeo, 1), edgeMat));
      group.add(triMesh);

      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const outDir = new THREE.Vector3(mid.x, 0.35, mid.z).normalize();
      explodableParts.push({
        mesh: triMesh,
        basePos: triMesh.position.clone(),
        offset: outDir.multiplyScalar(0.65),
      });
    }

    // 5 vértices (4 base + 1 topo)
    addVertexNodes(vertexGroup, [...corners, apex], vertexMat);
  } else if (meta.id === 'cilindro') {
    const r = 1.02;
    const h = 2.05;
    const cy = h / 2 + 0.05;

    // Lateral curva
    const sideGeo = new THREE.CylinderGeometry(r, r, h, 40, 1, true);
    const sideMesh = new THREE.Mesh(sideGeo, mainMat);
    sideMesh.position.y = cy;
    sideMesh.castShadow = true;
    sideMesh.receiveShadow = true;
    group.add(sideMesh);

    // Tampa superior e inferior separáveis
    const capGeo = new THREE.CylinderGeometry(r, r, 0.07, 40);
    const topCap = new THREE.Mesh(capGeo, secondaryMat);
    topCap.position.y = cy + h / 2;
    topCap.castShadow = true;
    topCap.add(new THREE.LineSegments(new THREE.EdgesGeometry(capGeo, 25), edgeMat));
    group.add(topCap);

    const botCap = new THREE.Mesh(capGeo, secondaryMat);
    botCap.position.y = cy - h / 2;
    botCap.castShadow = true;
    botCap.add(new THREE.LineSegments(new THREE.EdgesGeometry(capGeo, 25), edgeMat));
    group.add(botCap);

    // Aros decorativos nos contornos circulares
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.25,
      metalness: 0.72,
    });
    [cy + h / 2, cy - h / 2].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.015, 0.032, 12, 40), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      vertexGroup.add(ring);
    });

    explodableParts.push(
      { mesh: topCap, basePos: topCap.position.clone(), offset: new THREE.Vector3(0, 0.65, 0) },
      { mesh: botCap, basePos: botCap.position.clone(), offset: new THREE.Vector3(0, -0.32, 0) }
    );
  } else if (meta.id === 'cone') {
    const r = 1.12;
    const h = 2.15;
    const cy = h / 2 + 0.06;

    // Superfície lateral do cone
    const coneSideGeo = new THREE.ConeGeometry(r, h, 40, 1, true);
    const coneSide = new THREE.Mesh(coneSideGeo, mainMat);
    coneSide.position.y = cy;
    coneSide.castShadow = true;
    coneSide.receiveShadow = true;
    group.add(coneSide);

    // Base circular separável
    const baseGeo = new THREE.CylinderGeometry(r, r, 0.07, 40);
    const baseDisk = new THREE.Mesh(baseGeo, secondaryMat);
    baseDisk.position.y = 0.06;
    baseDisk.castShadow = true;
    baseDisk.add(new THREE.LineSegments(new THREE.EdgesGeometry(baseGeo, 25), edgeMat));
    group.add(baseDisk);

    // 1 vértice no topo + aro da base circular
    addVertexNodes(vertexGroup, [new THREE.Vector3(0, h + 0.06, 0)], vertexMat);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r + 0.015, 0.032, 12, 40),
      vertexMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;
    vertexGroup.add(ring);

    explodableParts.push(
      { mesh: coneSide, basePos: coneSide.position.clone(), offset: new THREE.Vector3(0, 0.42, 0) },
      { mesh: baseDisk, basePos: baseDisk.position.clone(), offset: new THREE.Vector3(0, -0.32, 0) }
    );
  } else {
    // Esfera composta: corpo principal + meridianos e equador de inspeção + polo
    const r = 1.12;
    const cy = r + 0.08;

    const sphereGeo = new THREE.SphereGeometry(r, 40, 32);
    const sphereMesh = new THREE.Mesh(sphereGeo, mainMat);
    sphereMesh.position.y = cy;
    sphereMesh.castShadow = true;
    sphereMesh.receiveShadow = true;
    group.add(sphereMesh);

    // Anéis meridianos didáticos mostrando curvatura constante em 3 eixos
    const meridianMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.25,
      metalness: 0.72,
    });
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.028, 12, 48), meridianMat);
    eqRing.rotation.x = Math.PI / 2;
    eqRing.position.y = cy;
    vertexGroup.add(eqRing);

    const merRing = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.028, 12, 48), meridianMat);
    merRing.position.y = cy;
    vertexGroup.add(merRing);

    // Ponto central (visível no modo Raio-X para mostrar o raio constante)
    const centerDot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), meridianMat);
    centerDot.position.y = cy;
    group.add(centerDot);

    const radiusStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, r, 10),
      meridianMat
    );
    radiusStick.rotation.z = Math.PI / 2;
    radiusStick.position.set(r / 2, cy, 0);
    group.add(radiusStick);
  }

  return { group, bodyMaterials, edgeMaterials, vertexGroup, explodableParts };
}

export const GeometrySolids3D: React.FC<GeometrySolids3DProps> = ({ onExploreSolid }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedSolid, setSelectedSolid] = useState<SolidKey>('cubo');
  const [highlightVertices, setHighlightVertices] = useState<boolean>(true);
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [exploded, setExploded] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);

  const selectedRef = useRef<SolidKey>('cubo');
  const highlightRef = useRef<boolean>(true);
  const xrayRef = useRef<boolean>(false);
  const explodedRef = useRef<boolean>(false);
  const autoRotateRef = useRef<boolean>(true);
  const resetCamRef = useRef<() => void>(() => {});

  useEffect(() => {
    selectedRef.current = selectedSolid;
  }, [selectedSolid]);

  useEffect(() => {
    highlightRef.current = highlightVertices;
  }, [highlightVertices]);

  useEffect(() => {
    xrayRef.current = xrayMode;
  }, [xrayMode]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef4fb);
    scene.fog = new THREE.Fog(0xeef4fb, 14, 28);

    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      60
    );
    camera.position.set(4.1, 3.1, 4.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.15, 0);
    controls.update();

    // Iluminação de estúdio claro para matemática escolar
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Chão claro contínuo + mesa giratória de desenho geométrico (LatheGeometry + CanvasTexture)
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 48),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.92 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.32;
    floor.receiveShadow = true;
    scene.add(floor);

    const pedestalProfile = [
      new THREE.Vector2(0.0, -0.32),
      new THREE.Vector2(2.35, -0.32),
      new THREE.Vector2(2.35, -0.14),
      new THREE.Vector2(2.15, -0.04),
      new THREE.Vector2(2.08, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    const woodTrimMat = new THREE.MeshStandardMaterial({
      color: 0xb47b4e,
      roughness: 0.55,
      metalness: 0.06,
    });
    const pedestal = new THREE.Mesh(new THREE.LatheGeometry(pedestalProfile, 48), woodTrimMat);
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    scene.add(pedestal);

    const gridTex = createDraftingGridTexture(renderer);
    const gridDisk = new THREE.Mesh(
      new THREE.CircleGeometry(2.04, 48),
      new THREE.MeshStandardMaterial({
        map: gridTex,
        roughness: 0.8,
        metalness: 0.02,
      })
    );
    gridDisk.rotation.x = -Math.PI / 2;
    gridDisk.position.y = 0.015;
    gridDisk.receiveShadow = true;
    scene.add(gridDisk);

    const contactShadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.025;
    scene.add(contactShadow);

    // Monta os 5 sólidos compostos em um palco rotativo
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const builtMap: Record<SolidKey, BuiltSolid> = {} as Record<SolidKey, BuiltSolid>;
    SOLIDS.forEach((meta) => {
      const built = buildCompositeSolid(meta);
      built.group.visible = meta.id === selectedRef.current;
      stageGroup.add(built.group);
      builtMap[meta.id] = built;
    });

    let transitioning = false;
    const goalCam = new THREE.Vector3(4.1, 3.1, 4.6);
    const goalTarget = new THREE.Vector3(0, 1.15, 0);

    controls.addEventListener('start', () => {
      transitioning = false;
    });

    resetCamRef.current = () => {
      goalCam.set(4.1, 3.1, 4.6);
      goalTarget.set(0, 1.15, 0);
      transitioning = true;
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const scheduler = createAfterDrawScheduler(renderer, isSoftwareGl);
    const clock = new THREE.Clock();
    let explodeProgress = 0;

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);

      if (autoRotateRef.current) {
        stageGroup.rotation.y += dt * 0.42;
      }

      const targetExplode = explodedRef.current ? 1 : 0;
      explodeProgress = THREE.MathUtils.damp(explodeProgress, targetExplode, 6, dt);

      SOLIDS.forEach((meta) => {
        const built = builtMap[meta.id];
        const isCurrent = meta.id === selectedRef.current;
        built.group.visible = isCurrent;
        if (!isCurrent) return;

        // Opacidade de Raio-X suavizada
        const targetOpacity = xrayRef.current ? 0.32 : 0.96;
        built.bodyMaterials.forEach((mat) => {
          mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 8, dt);
          mat.depthWrite = mat.opacity > 0.7;
        });

        // Destaque de vértices e arestas
        built.vertexGroup.visible = highlightRef.current;
        built.edgeMaterials.forEach((em) => {
          em.opacity = highlightRef.current || xrayRef.current ? 0.92 : 0.25;
          em.color.setHex(highlightRef.current ? 0x0f172a : 0x334155);
        });

        // Separação suave das faces ("Abrir Faces")
        built.explodableParts.forEach((part) => {
          part.mesh.position.set(
            part.basePos.x + part.offset.x * explodeProgress,
            part.basePos.y + part.offset.y * explodeProgress,
            part.basePos.z + part.offset.z * explodeProgress
          );
        });
      });

      if (transitioning) {
        SCRATCH_CAM.copy(goalCam);
        SCRATCH_TARGET.copy(goalTarget);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, SCRATCH_CAM.x, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, SCRATCH_CAM.y, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, SCRATCH_CAM.z, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, SCRATCH_TARGET.x, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, SCRATCH_TARGET.y, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, SCRATCH_TARGET.z, 5, dt);
        if (camera.position.distanceTo(SCRATCH_CAM) < 0.05) {
          transitioning = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduler.schedule(animate);
    };

    scheduler.schedule(animate);

    return () => {
      scheduler.cancel();
      resizeObserver.disconnect();
      controls.dispose();
      disposeSceneResources(scene, renderer, [envTex, gridTex, contactShadowTex]);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const current = SOLIDS.find((s) => s.id === selectedSolid) || SOLIDS[0];

  const handleSelectSolid = (id: SolidKey) => {
    setSelectedSolid(id);
    if (id === 'esfera') setExploded(false);
    onExploreSolid(id, false);
  };

  return (
    <div className="relative w-full h-full min-h-[420px] overflow-hidden bg-slate-100 select-none">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Laboratório 3D de sólidos geométricos interativos"
      />

      {/* Cartão superior esquerdo (solid surface, zero backdrop-filter sobre WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm">
        <div className="pointer-events-auto rounded-xl bg-white/95 border border-slate-200 p-3.5 text-slate-900 shadow-lg">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-800">
            <span className="inline-flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 shrink-0" />
              <span>{current.category}</span>
            </span>
            <span className="text-slate-600">
              {current.rolls ? 'Rola na mesa' : 'Não rola (faces planas)'}
            </span>
          </div>

          <h3 className="mt-1 font-display text-lg font-bold text-slate-900 leading-tight">
            {current.name}
          </h3>

          <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 border border-slate-200 p-2 text-center">
            <div>
              <span className="block text-[10px] font-semibold text-slate-500">Faces</span>
              <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                {current.faces.split(' ')[0]}
              </span>
            </div>
            <div className="border-x border-slate-200">
              <span className="block text-[10px] font-semibold text-slate-500">Arestas</span>
              <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                {current.edges}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold text-slate-500">Vértices</span>
              <span className="font-mono tabular-nums text-xs font-bold text-amber-700">
                {current.vertices.split(' ')[0]}
              </span>
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-700 leading-relaxed">{current.fact}</p>
          <p className="mt-1.5 text-[11px] text-slate-500 border-t border-slate-100 pt-1.5">
            No dia a dia: <span className="text-slate-700 font-medium">{current.examples}</span>
          </p>
        </div>
      </div>

      {/* Painel inferior recolhível */}
      <div className="absolute bottom-3 left-3 right-3 flex justify-center pointer-events-none">
        <div className="pointer-events-auto w-full max-w-2xl rounded-xl bg-white/95 border border-slate-200 text-slate-900 shadow-xl">
          <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200">
            <span className="text-xs font-semibold text-slate-700">
              Escolher Sólido Geométrico e Ferramentas de Inspeção
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => resetCamRef.current()}
                className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resetar</span>
              </button>
              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                aria-expanded={dockOpen}
                aria-label={dockOpen ? 'Recolher controles' : 'Mostrar controles'}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                {dockOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {dockOpen && (
            <div className="p-3 space-y-2.5">
              {/* Seletor dos 5 sólidos */}
              <div className="flex flex-wrap items-center gap-1.5">
                {SOLIDS.map((solid) => {
                  const active = selectedSolid === solid.id;
                  return (
                    <button
                      key={solid.id}
                      type="button"
                      onClick={() => handleSelectSolid(solid.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-blue-700 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {solid.id === 'piramide' ? 'Pirâmide' : solid.name}
                    </button>
                  );
                })}
              </div>

              {/* Ferramentas de inspeção geométrica */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setHighlightVertices((v) => !v);
                    onExploreSolid(selectedSolid, true);
                  }}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    highlightVertices
                      ? 'bg-amber-100 border border-amber-300 text-amber-950'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Vértices e Arestas</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setXrayMode((v) => !v);
                    onExploreSolid(selectedSolid, true);
                  }}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    xrayMode
                      ? 'bg-sky-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Raio-X</span>
                </button>

                {current.canExplode && (
                  <button
                    type="button"
                    onClick={() => {
                      setExploded((v) => !v);
                      onExploreSolid(selectedSolid, true);
                    }}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      exploded
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{exploded ? 'Fechar Faces' : 'Abrir Faces'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold whitespace-nowrap shrink-0 ml-auto"
                >
                  {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoRotate ? 'Pausar Giro' : 'Girar'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
