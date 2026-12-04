import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Flame, Mountain, Waves } from 'lucide-react';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createContactShadowTexture,
  createStudioRenderer,
  createSurfaceGrainTexture,
  detectSoftwareGl,
  disposeSceneResources,
} from '../../three/threeUtils';

export type LandformFocus = 'paisagem' | 'vulcao' | 'planalto' | 'planicie';

interface LandformInfo {
  title: string;
  subtitle: string;
  description: string;
  altitude: string;
}

const LANDFORM_COPY: Record<LandformFocus, LandformInfo> = {
  paisagem: {
    title: 'Paisagem Completa do Relevo',
    subtitle: 'Geografia · Formas da Superfície',
    description:
      'O relevo é o conjunto das diferentes formas da superfície da Terra: montanhas altas, planaltos retos no topo, vulcões e planícies perto dos rios e do mar.',
    altitude: 'De 0 m (mar) até 2.800 m',
  },
  vulcao: {
    title: 'Vulcão e Magma Interno',
    subtitle: 'Ciências & Geografia · Interior da Terra',
    description:
      'Os vulcões são aberturas na crosta terrestre por onde o magma quente do interior do planeta pode subir como lava, formando novas rochas quando esfria.',
    altitude: 'Cratera a 2.400 m',
  },
  planalto: {
    title: 'Planalto e Chapada',
    subtitle: 'Muito comum no Brasil',
    description:
      'Planaltos são terrenos elevados com topo mais plano e encostas desgastadas pela chuva e pelo vento ao longo de milhões de anos, como as chapadas brasileiras.',
    altitude: 'Topo plano a 1.100 m',
  },
  planicie: {
    title: 'Planície, Rio e Litoral',
    subtitle: 'Áreas baixas e férteis',
    description:
      'As planícies são áreas baixas e quase retas onde os rios correm devagar, depositam sedimentos férteis e encontram as águas do oceano.',
    altitude: 'Nível do mar (0 m – 120 m)',
  },
};

interface GeographyLandforms3DProps {
  onExploreLandform: (focus: LandformFocus, erupting: boolean) => void;
}

const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

export const GeographyLandforms3D: React.FC<GeographyLandforms3DProps> = ({
  onExploreLandform,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [focus, setFocus] = useState<LandformFocus>('paisagem');
  const [erupting, setErupting] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const focusRef = useRef<LandformFocus>('paisagem');
  const eruptingRef = useRef(false);
  const transitionRef = useRef(true);
  const callbackRef = useRef(onExploreLandform);
  callbackRef.current = onExploreLandform;

  useEffect(() => {
    focusRef.current = focus;
    transitionRef.current = true;
    callbackRef.current(focus, eruptingRef.current);
  }, [focus]);

  useEffect(() => {
    eruptingRef.current = erupting;
    callbackRef.current(focusRef.current, erupting);
  }, [erupting]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe0f2fe);
    scene.fog = new THREE.Fog(0xe0f2fe, 20, 52);

    const envTex = applyStudioEnvironment(renderer, scene);
    const shadowTex = createContactShadowTexture();
    const grassTex = createSurfaceGrainTexture(renderer, '#4ade80', '#16a34a');
    const sandstoneTex = createSurfaceGrainTexture(renderer, '#d97706', '#b45309');
    const basaltTex = createSurfaceGrainTexture(renderer, '#57534e', '#44403c');

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      120
    );
    camera.position.set(11.5, 8.2, 12.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5.5;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.addEventListener('start', () => {
      transitionRef.current = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x334155, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(10, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -11;
    keyLight.shadow.camera.right = 11;
    keyLight.shadow.camera.top = 11;
    keyLight.shadow.camera.bottom = -11;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const magmaLight = new THREE.PointLight(0xf97316, 1.2, 8, 1.6);
    magmaLight.position.set(-3.4, 4.3, -1.2);
    scene.add(magmaLight);

    // Contact shadow plane
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 12),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.44,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    scene.add(shadowPlane);

    const clickableMeshes: THREE.Object3D[] = [];
    const worldGroup = new THREE.Group();

    // Camadas geológicas visíveis na base do corte (Crosta + Rocha + Solo)
    const crustLayer = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.45, 8.2),
      new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.92 })
    );
    crustLayer.position.y = 0.225;
    worldGroup.add(crustLayer);

    const sedimentLayer = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.42, 8.2),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88 })
    );
    sedimentLayer.position.y = 0.66;
    worldGroup.add(sedimentLayer);

    // Planície verde à direita + faixa de areia costeira
    const plainDeck = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.24, 8.1),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.8 })
    );
    plainDeck.position.set(-1.65, 0.99, 0);
    plainDeck.receiveShadow = true;
    plainDeck.userData.focus = 'planicie';
    worldGroup.add(plainDeck);
    clickableMeshes.push(plainDeck);

    const beachDeck = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.2, 8.1),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.86 })
    );
    beachDeck.position.set(3.25, 0.96, 0);
    beachDeck.userData.focus = 'planicie';
    worldGroup.add(beachDeck);
    clickableMeshes.push(beachDeck);

    // Mar / Oceano na borda direita
    const oceanMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    const oceanMesh = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 8.08), oceanMat);
    oceanMesh.position.set(4.92, 0.93, 0);
    oceanMesh.userData.focus = 'planicie';
    worldGroup.add(oceanMesh);
    clickableMeshes.push(oceanMesh);

    // 1. VULCÃO COMPOSTO (Lathe cone + cratera + lago de magma + veios de lava + pico vizinho)
    const volcanoGroup = new THREE.Group();
    volcanoGroup.position.set(-3.4, 1.08, -1.2);

    const volcanoProfile = [
      new THREE.Vector2(2.35, 0),
      new THREE.Vector2(1.8, 0.95),
      new THREE.Vector2(1.18, 2.05),
      new THREE.Vector2(0.76, 3.0),
      new THREE.Vector2(0.56, 3.05),
      new THREE.Vector2(0.45, 2.65),
      new THREE.Vector2(0.0, 2.65),
    ];
    const volcanoBody = new THREE.Mesh(
      new THREE.LatheGeometry(volcanoProfile, 14),
      new THREE.MeshStandardMaterial({ map: basaltTex, roughness: 0.9, flatShading: true })
    );
    volcanoBody.castShadow = !isSoftwareGl;
    volcanoBody.receiveShadow = true;
    volcanoBody.userData.focus = 'vulcao';
    volcanoGroup.add(volcanoBody);
    clickableMeshes.push(volcanoBody);

    const lavaPoolMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });
    const lavaPool = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.48, 0.15, 16), lavaPoolMat);
    lavaPool.position.y = 2.86;
    lavaPool.userData.focus = 'vulcao';
    volcanoGroup.add(lavaPool);
    clickableMeshes.push(lavaPool);

    // Veio de lava escorrendo na encosta (TubeGeometry)
    const lavaFlowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, 2.95, 0.28),
      new THREE.Vector3(0.85, 2.1, 0.65),
      new THREE.Vector3(1.25, 1.1, 0.95),
      new THREE.Vector3(1.72, 0.22, 1.2),
    ]);
    const lavaStream = new THREE.Mesh(
      new THREE.TubeGeometry(lavaFlowCurve, 20, 0.085, 8, false),
      lavaPoolMat
    );
    volcanoGroup.add(lavaStream);

    // Montanha nevada vizinha (cordilheira)
    const peakMesh = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 2.55, 7),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88, flatShading: true })
    );
    peakMesh.position.set(-1.35, 1.25, 2.2);
    peakMesh.castShadow = !isSoftwareGl;
    const peakSnow = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 0.9, 7),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, flatShading: true })
    );
    peakSnow.position.set(-1.35, 2.15, 2.2);
    volcanoGroup.add(peakMesh, peakSnow);
    worldGroup.add(volcanoGroup);

    // 2. PLANALTO / CHAPADA BRASILEIRA (4 camadas escalonadas + vegetação no topo)
    const plateauGroup = new THREE.Group();
    plateauGroup.position.set(-0.2, 1.08, -1.7);

    const pBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 2.25, 0.95, 8),
      new THREE.MeshStandardMaterial({ map: sandstoneTex, roughness: 0.88, flatShading: true })
    );
    pBase.position.y = 0.475;
    pBase.castShadow = !isSoftwareGl;
    pBase.receiveShadow = true;
    pBase.userData.focus = 'planalto';
    clickableMeshes.push(pBase);

    const pMid = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.72, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82, flatShading: true })
    );
    pMid.position.y = 1.28;
    pMid.castShadow = !isSoftwareGl;
    pMid.userData.focus = 'planalto';
    clickableMeshes.push(pMid);

    const pTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.56, 0.16, 8),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.78 })
    );
    pTop.position.y = 1.72;
    pTop.receiveShadow = true;
    pTop.userData.focus = 'planalto';
    clickableMeshes.push(pTop);

    // Cachoeira descendo do planalto
    const waterfallMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.72, 0.08),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.18,
        clearcoat: 0.9,
      })
    );
    waterfallMesh.position.set(0.65, 0.88, 1.5);
    waterfallMesh.rotation.x = -0.18;

    plateauGroup.add(pBase, pMid, pTop, waterfallMesh);
    worldGroup.add(plateauGroup);

    // 3. RIO MEANDRANTE + BARCO A VELA COMPOSTO NA PLANÍCIE/LITORAL
    const riverCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 1.13, -0.1),
      new THREE.Vector3(0.95, 1.13, 1.25),
      new THREE.Vector3(2.15, 1.13, 0.65),
      new THREE.Vector3(3.75, 1.13, 1.3),
    ]);
    const riverMesh = new THREE.Mesh(
      new THREE.TubeGeometry(riverCurve, 28, 0.26, 8, false),
      oceanMat
    );
    riverMesh.scale.y = 0.24;
    riverMesh.position.y = 0.86;
    worldGroup.add(riverMesh);

    // Barco composto (casco + cabine + mastro + vela)
    const boatGroup = new THREE.Group();
    boatGroup.position.set(4.8, 1.06, 1.1);
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.16, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
    );
    const hullStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.06, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    hullStripe.position.y = -0.02;
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
    );
    mast.position.y = 0.36;
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(0.38, 0);
    sailShape.lineTo(0, 0.48);
    sailShape.closePath();
    const sail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sailShape, { depth: 0.02, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
    );
    sail.position.set(0.02, 0.14, -0.01);
    boatGroup.add(hull, hullStripe, mast, sail);
    worldGroup.add(boatGroup);

    // Árvores compostas espalhadas pelo planalto e planície
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const treeCoords: [number, number, number][] = [
      [-0.5, 2.86, -2.0],
      [0.45, 2.86, -1.4],
      [-0.7, 1.1, 2.3],
      [0.5, 1.1, 2.7],
      [1.8, 1.1, -1.6],
      [2.2, 1.1, 2.3],
    ];
    treeCoords.forEach(([x, y, z]) => {
      const tg = new THREE.Group();
      tg.position.set(x, y, z);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.36, 7), trunkMat);
      tr.position.y = 0.18;
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), crownMat);
      c1.position.y = 0.48;
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), crownMat);
      c2.position.set(0.14, 0.56, 0.08);
      tg.add(tr, c1, c2);
      worldGroup.add(tg);
    });

    scene.add(worldGroup);

    // InstancedMesh: Fumaça / Cinzas + Fagulhas de Lava do Vulcão (48 partículas)
    const emberCount = 48;
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xea580c,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    });
    const emberMesh = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      emberMat,
      emberCount
    );
    emberMesh.frustumCulled = false;
    scene.add(emberMesh);

    const emberSeeds = Array.from({ length: emberCount }, (_, i) => ({
      angle: (i * 2.39996) % (Math.PI * 2),
      spread: 0.35 + (i % 7) * 0.22,
      speed: 1.4 + (i % 5) * 0.32,
      phase: (i / emberCount) * 2.4,
    }));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycast click on landforms
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitFocus = hits[0].object.userData.focus as LandformFocus | undefined;
        if (hitFocus) setFocus(hitFocus);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    const scheduler = createAfterDrawScheduler(renderer, isSoftwareGl);

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const isErupt = eruptingRef.current;

      // Barco balançando suavemente no mar
      boatGroup.position.y = 1.06 + Math.sin(t * 2.0) * 0.04;
      boatGroup.rotation.z = Math.sin(t * 1.6) * 0.06;

      // Brilho da lava no vulcão
      lavaPoolMat.emissiveIntensity = isErupt ? 1.9 + Math.sin(t * 8) * 0.35 : 0.95 + Math.sin(t * 2) * 0.15;
      magmaLight.intensity = isErupt ? 2.8 : 0.9;

      // Partículas do vulcão (fumaça suave em repouso, jato parabólico em erupção)
      for (let i = 0; i < emberCount; i++) {
        const s = emberSeeds[i];
        const age = (t * (isErupt ? s.speed : 0.48) + s.phase) % 2.4;
        if (isErupt) {
          const r = age * s.spread;
          const y = 4.05 + age * 2.5 - age * age * 1.15;
          dummy.position.set(
            -3.4 + Math.cos(s.angle) * r,
            Math.max(1.2, y),
            -1.2 + Math.sin(s.angle) * r
          );
          dummy.scale.setScalar(Math.max(0.01, (1 - age / 2.4) * 1.15));
        } else {
          // Apenas uma pequena pluma calma saindo da cratera
          const y = 4.08 + age * 0.9;
          dummy.position.set(
            -3.4 + Math.cos(s.angle + t * 0.4) * (0.18 + age * 0.16),
            y,
            -1.2 + Math.sin(s.angle + t * 0.4) * (0.18 + age * 0.16)
          );
          dummy.scale.setScalar(i % 3 === 0 ? Math.sin((age / 2.4) * Math.PI) * 0.55 : 0.001);
        }
        dummy.rotation.set(t + i, t * 0.7, 0);
        dummy.updateMatrix();
        emberMesh.setMatrixAt(i, dummy.matrix);
      }
      emberMesh.instanceMatrix.needsUpdate = true;

      // Damped camera preset transitions
      const f = focusRef.current;
      if (f === 'paisagem') {
        _targetGoal.set(0.2, 1.7, 0.2);
        _camGoal.set(10.8, 7.6, 11.4);
      } else if (f === 'vulcao') {
        _targetGoal.set(-3.4, 2.8, -1.2);
        _camGoal.set(1.5, 5.8, 5.2);
      } else if (f === 'planalto') {
        _targetGoal.set(-0.2, 2.2, -1.5);
        _camGoal.set(4.2, 4.9, 5.2);
      } else {
        _targetGoal.set(3.2, 1.2, 0.8);
        _camGoal.set(8.6, 4.4, 7.2);
      }

      if (transitionRef.current) {
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.5, dt);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.2, dt);
        if (camera.position.distanceTo(_camGoal) < 0.08) {
          transitionRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduler.schedule(tick);
    };

    scheduler.schedule(tick);

    return () => {
      scheduler.cancel();
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      disposeSceneResources(scene, renderer, [
        envTex,
        shadowTex,
        grassTex,
        sandstoneTex,
        basaltTex,
      ]);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentInfo = LANDFORM_COPY[focus];

  return (
    <div className="relative w-full h-full min-h-[420px] bg-sky-100 overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Readout Superior Esquerdo (Superfície sólida sem backdrop-filter sobre WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm z-10 rounded-xl bg-white/95 border border-slate-200 p-3.5 text-slate-900 shadow-md">
        <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
          <span>Geografia 3D</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{currentInfo.subtitle}</span>
        </div>
        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">{currentInfo.title}</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {currentInfo.description}
        </p>
        <p className="mt-2 text-[11px] font-mono tabular-nums text-slate-500">
          {currentInfo.altitude}
        </p>
      </div>

      {/* Dock Inferior Recolhível */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-2xl flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-md bg-white/95 border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[32px] whitespace-nowrap shrink-0 shadow-sm"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {dockCollapsed ? 'Mostrar Controles 3D' : 'Ocultar Controles'}
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-white/95 border border-slate-300 p-2.5 shadow-xl flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'paisagem', label: 'Paisagem' },
                  { id: 'vulcao', label: 'Vulcão' },
                  { id: 'planalto', label: 'Planalto' },
                  { id: 'planicie', label: 'Planície & Mar' },
                ] as { id: LandformFocus; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFocus(item.id)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    focus === item.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {item.id === 'planicie' ? (
                    <Waves className="w-3.5 h-3.5" />
                  ) : (
                    <Mountain className="w-3.5 h-3.5" />
                  )}
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setErupting((v) => !v);
                setFocus('vulcao');
              }}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                erupting
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-orange-100 text-orange-950 border border-orange-300 hover:bg-orange-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              {erupting ? 'Acalmar Vulcão' : 'Simular Erupção'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
