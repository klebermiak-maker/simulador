import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, CloudRain, Sun, Wind } from 'lucide-react';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createContactShadowTexture,
  createStudioRenderer,
  createSurfaceGrainTexture,
  detectSoftwareGl,
  disposeSceneResources,
} from '../../three/threeUtils';

type CycleStage = 'evaporacao' | 'condensacao' | 'precipitacao';

interface WaterCycle3DProps {
  onInteractStage: (stage: CycleStage, heat: number) => void;
}

const STAGE_COPY: Record<CycleStage, { title: string; detail: string }> = {
  evaporacao: {
    title: '1. Evaporação',
    detail: 'O calor do Sol aquece a água do lago e ela sobe em forma de vapor invisível para o céu.',
  },
  condensacao: {
    title: '2. Condensação',
    detail: 'No alto, o ar é mais frio! O vapor se junta em gotinhas minúsculas formando as nuvens.',
  },
  precipitacao: {
    title: '3. Precipitação (Chuva)',
    detail: 'Quando as nuvens ficam bem cheias e pesadas, a água cai como chuva e volta para o rio e lago.',
  },
};

const _camPos = new THREE.Vector3();
const _targetPos = new THREE.Vector3();

export const WaterCycle3D: React.FC<WaterCycle3DProps> = ({ onInteractStage }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [heatLevel, setHeatLevel] = useState(65); // 20°C a 40°C visualizado como % de intensidade solar
  const [stage, setStage] = useState<CycleStage>('evaporacao');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const heatRef = useRef(65);
  const stageRef = useRef<CycleStage>('evaporacao');
  const transitionRef = useRef(true);
  const callbackRef = useRef(onInteractStage);
  callbackRef.current = onInteractStage;

  useEffect(() => {
    heatRef.current = heatLevel;
    callbackRef.current(stageRef.current, heatLevel);
  }, [heatLevel]);

  useEffect(() => {
    stageRef.current = stage;
    transitionRef.current = true;
    callbackRef.current(stage, heatRef.current);
  }, [stage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.Fog(0xdbeafe, 18, 46);

    const envTex = applyStudioEnvironment(renderer, scene);
    const shadowTex = createContactShadowTexture();
    const grassTex = createSurfaceGrainTexture(renderer, '#4ade80', '#22c55e');
    const rockTex = createSurfaceGrainTexture(renderer, '#64748b', '#475569');

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      120
    );
    camera.position.set(10, 7.5, 11.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.addEventListener('start', () => {
      transitionRef.current = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
    keyLight.position.set(9, 13, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Diorama root anchored at bottom-center
    const islandGroup = new THREE.Group();

    // Soft radial contact shadow plane beneath diorama
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(15, 11),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.02;
    scene.add(contactShadow);

    // Base soil/rock slab
    const baseSlab = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.8, 7.6),
      new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.9, metalness: 0.02 })
    );
    baseSlab.position.y = 0.4;
    baseSlab.receiveShadow = true;
    islandGroup.add(baseSlab);

    // Meadow deck
    const meadow = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.22, 7.5),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.82, metalness: 0 })
    );
    meadow.position.y = 0.91;
    meadow.receiveShadow = true;
    islandGroup.add(meadow);

    // Mountain peak (composite 3-part: lower slope, upper peak, snow cap)
    const mountainGroup = new THREE.Group();
    mountainGroup.position.set(-3.1, 1.0, -0.9);
    const mBase = new THREE.Mesh(
      new THREE.ConeGeometry(2.7, 2.8, 7),
      new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92, flatShading: true })
    );
    mBase.position.y = 1.4;
    mBase.castShadow = !isSoftwareGl;
    mBase.receiveShadow = true;

    const mUpper = new THREE.Mesh(
      new THREE.ConeGeometry(1.75, 2.1, 7),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, flatShading: true })
    );
    mUpper.position.set(0.2, 2.35, 0.15);
    mUpper.castShadow = !isSoftwareGl;

    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 1.05, 7),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, flatShading: true })
    );
    snowCap.position.set(0.2, 3.05, 0.15);
    mountainGroup.add(mBase, mUpper, snowCap);
    islandGroup.add(mountainGroup);

    // River channel + Shimmering Lake
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    });
    const riverCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 1.05, -0.3),
      new THREE.Vector3(-0.7, 1.05, 0.7),
      new THREE.Vector3(0.9, 1.05, 0.35),
      new THREE.Vector3(2.3, 1.05, 0.5),
    ]);
    const riverMesh = new THREE.Mesh(new THREE.TubeGeometry(riverCurve, 24, 0.28, 8, false), riverMat);
    riverMesh.scale.y = 0.28;
    riverMesh.position.y = 0.76;
    islandGroup.add(riverMesh);

    const lake = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.14, 32), riverMat);
    lake.position.set(2.9, 0.99, 0.5);
    lake.receiveShadow = true;
    islandGroup.add(lake);

    // 4 Composite 3-part stylized pine trees grounded flush on meadow
    const treePositions = [
      [-1.1, 1.02, -2.2],
      [0.3, 1.02, -1.9],
      [-2.2, 1.02, 2.1],
      [0.8, 1.02, 2.4],
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.92 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
    treePositions.forEach(([tx, ty, tz]) => {
      const tree = new THREE.Group();
      tree.position.set(tx, ty, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.45, 8), trunkMat);
      trunk.position.y = 0.225;
      const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.65, 8), leafMat1);
      tier1.position.y = 0.65;
      const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 8), leafMat2);
      tier2.position.y = 1.02;
      tree.add(trunk, tier1, tier2);
      islandGroup.add(tree);
    });

    scene.add(islandGroup);

    // Composite Sun (Core + Glow ring + Rays)
    const sunGroup = new THREE.Group();
    sunGroup.position.set(3.4, 5.4, -1.6);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        roughness: 0.35,
      })
    );
    const sunHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.04, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55 })
    );
    sunGroup.add(sunCore, sunHalo);
    for (let i = 0; i < 8; i++) {
      const ray = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.28, 6),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      const ang = (i * Math.PI * 2) / 8;
      ray.position.set(Math.cos(ang) * 1.12, Math.sin(ang) * 1.12, 0);
      ray.rotation.z = ang - Math.PI / 2;
      sunGroup.add(ray);
    }
    scene.add(sunGroup);

    // Composite Clouds (3 multi-puff clouds)
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88, metalness: 0 });
    const cloudsGroup = new THREE.Group();
    const cloudSpecs = [
      { x: 0.8, y: 4.9, z: 0.4, s: 1.0 },
      { x: -1.8, y: 5.1, z: -0.6, s: 1.15 },
      { x: -2.9, y: 4.7, z: 0.8, s: 0.9 },
    ];
    cloudSpecs.forEach((c) => {
      const cg = new THREE.Group();
      cg.position.set(c.x, c.y, c.z);
      cg.scale.setScalar(c.s);
      const puffs = [
        [0, 0, 0, 0.55],
        [-0.45, -0.08, 0.1, 0.42],
        [0.48, -0.06, -0.05, 0.44],
        [0.15, 0.22, 0.08, 0.4],
        [-0.18, 0.18, -0.1, 0.36],
      ];
      puffs.forEach(([px, py, pz, pr]) => {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 16, 16), cloudMat);
        puff.position.set(px, py, pz);
        cg.add(puff);
      });
      cloudsGroup.add(cg);
    });
    scene.add(cloudsGroup);

    // InstancedMesh 1: Vapor droplets rising from lake (55 particles)
    const vaporCount = 55;
    const vaporMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      roughness: 0.3,
    });
    const vaporMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 10, 10), vaporMat, vaporCount);
    vaporMesh.frustumCulled = false;
    scene.add(vaporMesh);

    const vaporSeeds = Array.from({ length: vaporCount }, (_, i) => ({
      x: 1.6 + ((i * 37) % 24) / 10,
      z: -0.6 + ((i * 19) % 22) / 10,
      phase: (i / vaporCount) * 4.0,
    }));

    // InstancedMesh 2: Rain droplets falling onto mountain & river (75 particles)
    const rainCount = 75;
    const rainMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
    });
    const rainMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.032, 0.26, 6), rainMat, rainCount);
    rainMesh.frustumCulled = false;
    scene.add(rainMesh);

    const rainSeeds = Array.from({ length: rainCount }, (_, i) => ({
      x: -3.6 + ((i * 29) % 34) / 10,
      z: -1.1 + ((i * 23) % 22) / 10,
      phase: (i / rainCount) * 3.6,
    }));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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
      const heatNorm = heatRef.current / 100; // 0.2 .. 1.0

      // Sun spin & intensity response
      sunGroup.rotation.z = t * 0.25;
      sunCore.scale.setScalar(0.85 + heatNorm * 0.3);
      keyLight.intensity = 1.0 + heatNorm * 0.7;

      // Cloud tint reflects condensation/rain readiness
      const cloudShade = 0.98 - heatNorm * 0.16;
      cloudMat.color.setRGB(cloudShade * 0.94, cloudShade * 0.97, cloudShade);
      cloudsGroup.position.x = Math.sin(t * 0.3) * 0.25;

      // Update rising vapor instances
      vaporMat.opacity = 0.2 + heatNorm * 0.65;
      for (let i = 0; i < vaporCount; i++) {
        const seed = vaporSeeds[i];
        const cycle = (t * (0.55 + heatNorm * 0.85) + seed.phase) % 3.6;
        const y = 1.15 + cycle;
        const driftX = -cycle * 0.55;
        dummy.position.set(seed.x + driftX + Math.sin(t * 2 + i) * 0.08, y, seed.z);
        const fadeScale = Math.sin((cycle / 3.6) * Math.PI) * (0.65 + heatNorm * 0.55);
        dummy.scale.setScalar(Math.max(0.01, fadeScale));
        dummy.updateMatrix();
        vaporMesh.setMatrixAt(i, dummy.matrix);
      }
      vaporMesh.instanceMatrix.needsUpdate = true;

      // Update falling rain instances
      const rainActive = heatRef.current >= 40 || stageRef.current === 'precipitacao';
      rainMesh.visible = rainActive;
      if (rainActive) {
        const rainSpeed = 2.4 + heatNorm * 2.4;
        for (let i = 0; i < rainCount; i++) {
          const seed = rainSeeds[i];
          const fall = (t * rainSpeed + seed.phase) % 3.4;
          const y = 4.6 - fall;
          dummy.position.set(seed.x, y, seed.z);
          dummy.scale.setScalar(y < 1.2 ? 0.01 : 0.7 + heatNorm * 0.4);
          dummy.updateMatrix();
          rainMesh.setMatrixAt(i, dummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;
      }

      // Smooth damped camera presets per stage
      const st = stageRef.current;
      if (st === 'evaporacao') {
        _targetPos.set(2.4, 2.2, 0.3);
        _camPos.set(7.8, 5.2, 7.6);
      } else if (st === 'condensacao') {
        _targetPos.set(-0.5, 4.4, 0.2);
        _camPos.set(5.8, 6.2, 8.6);
      } else {
        _targetPos.set(-2.3, 2.4, 0.1);
        _camPos.set(4.5, 5.2, 9.2);
      }

      if (transitionRef.current) {
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetPos.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetPos.y, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetPos.z, 4.5, dt);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, 4.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, 4.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, 4.2, dt);
        if (camera.position.distanceTo(_camPos) < 0.08) {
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
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      disposeSceneResources(scene, renderer, [envTex, shadowTex, grassTex, rockTex]);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const tempCelsius = Math.round(18 + (heatLevel / 100) * 22);
  const currentStage = STAGE_COPY[stage];

  return (
    <div className="relative w-full h-[540px] sm:h-[600px] bg-sky-100 overflow-hidden rounded-xl border border-slate-200">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Concept Readout (Solid high-contrast card) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm z-10 rounded-xl bg-white/95 border border-slate-200 p-3.5 text-slate-900 shadow-md">
        <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
          <span>Simulador 3D</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">Calor Solar: {tempCelsius} °C</span>
        </div>
        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">{currentStage.title}</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">{currentStage.detail}</p>
      </div>

      {/* Collapsible Bottom Control Dock */}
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
          <div className="w-full rounded-xl bg-white/95 border border-slate-300 p-3 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStage('evaporacao')}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  stage === 'evaporacao' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Evaporação
              </button>
              <button
                type="button"
                onClick={() => setStage('condensacao')}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  stage === 'condensacao' ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                Nuvens
              </button>
              <button
                type="button"
                onClick={() => setStage('precipitacao')}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                  stage === 'precipitacao' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <CloudRain className="w-3.5 h-3.5" />
                Chuva
              </button>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 shrink-0">
              <span className="whitespace-nowrap">Calor do Sol:</span>
              <input
                type="range"
                min={20}
                max={100}
                value={heatLevel}
                onChange={(e) => setHeatLevel(Number(e.target.value))}
                className="w-28 sm:w-36 accent-amber-500 h-6 cursor-pointer"
              />
              <span className="font-mono tabular-nums w-12 text-right">{tempCelsius}°C</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
