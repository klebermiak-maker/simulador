import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Droplets, Sun } from 'lucide-react';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createContactShadowTexture,
  createStudioRenderer,
  createSurfaceGrainTexture,
  detectSoftwareGl,
  disposeSceneResources,
} from '../../three/threeUtils';

type PlantFocus = 'completa' | 'raizes' | 'folhas';

interface PlantLab3DProps {
  onBalanceCare: (sun: number, water: number) => void;
}

const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

export const PlantLab3D: React.FC<PlantLab3DProps> = ({ onBalanceCare }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sunlight, setSunlight] = useState(75);
  const [water, setWater] = useState(70);
  const [focus, setFocus] = useState<PlantFocus>('completa');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const sunRef = useRef(75);
  const waterRef = useRef(70);
  const focusRef = useRef<PlantFocus>('completa');
  const transitionRef = useRef(true);
  const careCallbackRef = useRef(onBalanceCare);
  careCallbackRef.current = onBalanceCare;

  useEffect(() => {
    sunRef.current = sunlight;
    waterRef.current = water;
    careCallbackRef.current(sunlight, water);
  }, [sunlight, water]);

  useEffect(() => {
    focusRef.current = focus;
    transitionRef.current = true;
  }, [focus]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xecfdf5);
    scene.fog = new THREE.Fog(0xecfdf5, 14, 34);

    const envTex = applyStudioEnvironment(renderer, scene);
    const shadowTex = createContactShadowTexture();
    const soilTex = createSurfaceGrainTexture(renderer, '#573b26', '#3b2618');
    const tableTex = createSurfaceGrainTexture(renderer, '#e2e8f0', '#cbd5e1');

    const camera = new THREE.PerspectiveCamera(
      44,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      80
    );
    camera.position.set(4.6, 3.8, 6.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.addEventListener('start', () => {
      transitionRef.current = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xf0fdf4, 0x475569, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.4);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Lab table surface
    const tableMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.5, 0.3, 40),
      new THREE.MeshStandardMaterial({ map: tableTex, roughness: 0.72, metalness: 0.05 })
    );
    tableMesh.position.y = -0.15;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.42 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // Plant Assembly (Bottom-center pivot at y=0)
    const plantRoot = new THREE.Group();

    // Terracotta pot via LatheGeometry
    const potPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.75, 0.0),
      new THREE.Vector2(0.98, 1.25),
      new THREE.Vector2(1.08, 1.25),
      new THREE.Vector2(1.08, 1.42),
      new THREE.Vector2(0.92, 1.42),
      new THREE.Vector2(0.84, 1.22),
      new THREE.Vector2(0.0, 1.22),
    ];
    const potGeo = new THREE.LatheGeometry(potPoints, 32);
    const potMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.68, metalness: 0.04 });
    const potMesh = new THREE.Mesh(potGeo, potMat);
    potMesh.castShadow = !isSoftwareGl;
    potMesh.receiveShadow = true;
    plantRoot.add(potMesh);

    // Soil mound
    const soilMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.91, 0.85, 0.2, 24),
      new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.95 })
    );
    soilMesh.position.y = 1.22;
    plantRoot.add(soilMesh);

    // Visible root cutaway collar (4 root tendrils)
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.82 });
    for (let r = 0; r < 4; r++) {
      const ang = (r * Math.PI * 2) / 4 + 0.4;
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.25, 0),
        new THREE.Vector3(Math.cos(ang) * 0.35, 1.02, Math.sin(ang) * 0.35),
        new THREE.Vector3(Math.cos(ang) * 0.62, 0.72, Math.sin(ang) * 0.62),
      ]);
      const rMesh = new THREE.Mesh(new THREE.TubeGeometry(rCurve, 12, 0.032, 8, false), rootMat);
      plantRoot.add(rMesh);
    }

    // Curved Stem via TubeGeometry
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.28, 0),
      new THREE.Vector3(0.08, 2.0, 0.05),
      new THREE.Vector3(-0.04, 2.8, -0.04),
      new THREE.Vector3(0.02, 3.45, 0),
    ]);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.58 });
    const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 24, 0.068, 12, false), stemMat);
    stemMesh.castShadow = !isSoftwareGl;
    plantRoot.add(stemMesh);

    // Sculpted extruded leaves (4 composite leaves)
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.42, 0.25, 0.85, 0.02);
    leafShape.quadraticCurveTo(0.42, -0.25, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.42, metalness: 0.05 });

    const leafAnchors: { y: number; rotY: number; tilt: number }[] = [
      { y: 1.85, rotY: 0.3, tilt: 0.25 },
      { y: 2.2, rotY: 2.4, tilt: 0.2 },
      { y: 2.6, rotY: 4.1, tilt: 0.15 },
      { y: 2.9, rotY: 5.5, tilt: 0.12 },
    ];
    const leafGroups: THREE.Group[] = [];
    leafAnchors.forEach((cfg) => {
      const lg = new THREE.Group();
      lg.position.set(0, cfg.y, 0);
      lg.rotation.y = cfg.rotY;
      const blade = new THREE.Mesh(leafGeo, leafMat);
      blade.rotation.z = cfg.tilt;
      blade.castShadow = !isSoftwareGl;
      lg.add(blade);
      plantRoot.add(lg);
      leafGroups.push(lg);
    });

    // Multi-part Blossom at top
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(0.02, 3.48, 0);
    const flowerCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
    );
    flowerGroup.add(flowerCenter);
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
    const petals: THREE.Mesh[] = [];
    for (let p = 0; p < 6; p++) {
      const ang = (p * Math.PI * 2) / 6;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), petalMat);
      petal.scale.set(1.3, 0.35, 0.9);
      petal.position.set(Math.cos(ang) * 0.26, 0.02, Math.sin(ang) * 0.26);
      petal.rotation.y = -ang;
      flowerGroup.add(petal);
      petals.push(petal);
    }
    plantRoot.add(flowerGroup);
    scene.add(plantRoot);

    // InstancedMesh: Oxygen O2 bubbles rising from leaves (28 bubbles)
    const o2Count = 28;
    const o2Mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
      roughness: 0.15,
      metalness: 0.1,
    });
    const o2Mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 10), o2Mat, o2Count);
    o2Mesh.frustumCulled = false;
    scene.add(o2Mesh);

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
      const sNorm = sunRef.current / 100;
      const wNorm = waterRef.current / 100;
      const health = Math.min(sNorm, wNorm);

      // Update lighting & leaf vibrancy based on Sunlight & Water
      keyLight.intensity = 0.65 + sNorm * 1.1;
      leafMat.color.setHSL(0.28 + health * 0.08, 0.45 + health * 0.35, 0.38 + health * 0.12);
      leafGroups.forEach((lg, idx) => {
        const droop = (1 - wNorm) * 0.45;
        lg.rotation.z = -droop + Math.sin(t * 1.4 + idx) * 0.03;
      });
      flowerGroup.scale.setScalar(0.65 + health * 0.45);
      flowerGroup.rotation.y = t * 0.2;

      // Oxygen photosynthesis bubbles
      const bubbleSpeed = 0.45 + health * 1.1;
      o2Mat.opacity = 0.15 + health * 0.7;
      for (let i = 0; i < o2Count; i++) {
        const phase = (t * bubbleSpeed + i * 0.27) % 2.4;
        const ang = i * 1.7;
        const r = 0.45 + (i % 4) * 0.18;
        dummy.position.set(Math.cos(ang) * r, 2.0 + phase, Math.sin(ang) * r);
        dummy.scale.setScalar(Math.sin((phase / 2.4) * Math.PI) * (0.4 + health * 0.7));
        dummy.updateMatrix();
        o2Mesh.setMatrixAt(i, dummy.matrix);
      }
      o2Mesh.instanceMatrix.needsUpdate = true;

      // Camera damping per selected zone
      const f = focusRef.current;
      if (f === 'completa') {
        _targetGoal.set(0, 2.1, 0);
        _camGoal.set(4.5, 3.6, 5.8);
      } else if (f === 'raizes') {
        _targetGoal.set(0, 1.05, 0);
        _camGoal.set(2.4, 2.1, 3.1);
      } else {
        _targetGoal.set(0, 2.75, 0);
        _camGoal.set(2.8, 3.4, 3.6);
      }

      if (transitionRef.current) {
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetGoal.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetGoal.y, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetGoal.z, 4.5, dt);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.5, dt);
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
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      disposeSceneResources(scene, renderer, [envTex, shadowTex, soilTex, tableTex]);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const balanced = sunlight >= 55 && water >= 55;

  return (
    <div className="relative w-full h-[540px] sm:h-[600px] bg-emerald-50 overflow-hidden rounded-xl border border-emerald-200">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top-Left Concept Readout */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm z-10 rounded-xl bg-white/95 border border-emerald-200 p-3.5 text-slate-900 shadow-md">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
          <span>Botânica 3D</span>
          <span aria-hidden="true">·</span>
          <span>{balanced ? 'Fotossíntese Ativa' : 'Precisa de Mais Luz ou Água'}</span>
        </div>
        <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
          {focus === 'raizes'
            ? 'Raízes e Solo'
            : focus === 'folhas'
              ? 'Folhas e Oxigênio (O₂)'
              : 'Planta Viva Completa'}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {balanced
            ? 'Ótimo equilíbrio! As bolhinhas azuis mostram o oxigênio sendo liberado pelas folhas durante a fotossíntese.'
            : 'Aumente a Luz Solar e a Água nos controles abaixo para ver a planta ganhar cor e liberar mais oxigênio.'}
        </p>
      </div>

      {/* Collapsible Bottom Dock */}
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
          <div className="w-full rounded-xl bg-white/95 border border-slate-300 p-3 shadow-xl flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['completa', 'raizes', 'folhas'] as PlantFocus[]).map((part) => (
                  <button
                    key={part}
                    type="button"
                    onClick={() => setFocus(part)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      focus === part
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {part === 'completa' ? 'Planta Inteira' : part === 'raizes' ? 'Ver Raízes' : 'Ver Folhas & Flor'}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono tabular-nums text-emerald-700 font-semibold">
                {balanced ? 'Fotossíntese: Forte' : 'Fotossíntese: Baixa'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="whitespace-nowrap">Luz Solar:</span>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={sunlight}
                  onChange={(e) => setSunlight(Number(e.target.value))}
                  className="flex-1 accent-amber-500 h-6 cursor-pointer"
                />
                <span className="font-mono tabular-nums w-9 text-right">{sunlight}%</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Droplets className="w-4 h-4 text-sky-600 shrink-0" />
                <span className="whitespace-nowrap">Água:</span>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={water}
                  onChange={(e) => setWater(Number(e.target.value))}
                  className="flex-1 accent-sky-600 h-6 cursor-pointer"
                />
                <span className="font-mono tabular-nums w-9 text-right">{water}%</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
