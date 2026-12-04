import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createProceduralPlanetTexture,
  createStudioRenderer,
  detectSoftwareGl,
  disposeSceneResources,
} from '../../three/threeUtils';

export type PlanetKey = 'sol' | 'terra' | 'marte' | 'saturno';

interface PlanetFact {
  id: PlanetKey;
  name: string;
  subtitle: string;
  curiosity: string;
  temperature: string;
  orbitDuration: string;
}

const PLANETS: Record<PlanetKey, PlanetFact> = {
  sol: {
    id: 'sol',
    name: 'Sol (Nossa Estrela)',
    subtitle: 'Centro do Sistema Solar',
    curiosity:
      'O Sol é uma estrela gigante feita de gases quentes que ilumina e aquece todos os planetas ao seu redor.',
    temperature: '5.500 °C na superfície',
    orbitDuration: 'Estrela central',
  },
  terra: {
    id: 'terra',
    name: 'Planeta Terra',
    subtitle: 'Nosso lar azul',
    curiosity:
      'A Terra tem água líquida, atmosfera respirável e uma Lua que gira ao redor dela controlando as marés.',
    temperature: '15 °C em média',
    orbitDuration: '365 dias ao redor do Sol',
  },
  marte: {
    id: 'marte',
    name: 'Marte',
    subtitle: 'O Planeta Vermelho',
    curiosity:
      'Sua cor avermelhada vem da poeira de ferro no solo. Lá fica o Monte Olimpo, o maior vulcão do Sistema Solar!',
    temperature: '-63 °C em média',
    orbitDuration: '687 dias ao redor do Sol',
  },
  saturno: {
    id: 'saturno',
    name: 'Saturno',
    subtitle: 'O Gigante dos Anéis',
    curiosity:
      'Seus anéis brilhantes são feitos de bilhões de pedaços de gelo e rocha girando como uma pista espacial.',
    temperature: '-140 °C nas nuvens',
    orbitDuration: '29 anos ao redor do Sol',
  },
};

interface SolarSystem3DProps {
  onInspectPlanet: (planetId: PlanetKey) => void;
}

const _targetPos = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _rocketTarget = new THREE.Vector3();

export const SolarSystem3D: React.FC<SolarSystem3DProps> = ({ onInspectPlanet }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetKey>('terra');
  const [isOrbiting, setIsOrbiting] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const selectedPlanetRef = useRef<PlanetKey>('terra');
  const isOrbitingRef = useRef(true);
  const transitionActiveRef = useRef(true);
  const inspectCallbackRef = useRef(onInspectPlanet);
  inspectCallbackRef.current = onInspectPlanet;

  useEffect(() => {
    selectedPlanetRef.current = selectedPlanet;
    transitionActiveRef.current = true;
    inspectCallbackRef.current(selectedPlanet);
  }, [selectedPlanet]);

  useEffect(() => {
    isOrbitingRef.current = isOrbiting;
  }, [isOrbiting]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1528);
    scene.fog = new THREE.FogExp2(0x0b1528, 0.011);

    const envTex = applyStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      180
    );
    camera.position.set(10, 8, 16);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // Three-point + Hemisphere + Solar PointLight
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.5);
    keyLight.position.set(12, 16, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const sunLight = new THREE.PointLight(0xfef08a, 3.2, 48, 1.3);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Instanced stars (260 stars)
    const starGeo = new THREE.OctahedronGeometry(0.11, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const starCount = 260;
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      const radius = 34 + (i % 14) * 1.3;
      dummy.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      );
      const s = 0.65 + (i % 5) * 0.22;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    const clickableMeshes: THREE.Object3D[] = [];

    // 1. SOL (4-part composite group)
    const sunTex = createProceduralPlanetTexture(renderer, 'sun');
    const sunGroup = new THREE.Group();
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 36, 36),
      new THREE.MeshStandardMaterial({
        map: sunTex,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 0.9,
        roughness: 0.45,
        metalness: 0.05,
      })
    );
    sunCore.userData.planetId = 'sol';
    sunGroup.add(sunCore);
    clickableMeshes.push(sunCore);

    const sunCorona = new THREE.Mesh(
      new THREE.SphereGeometry(2.42, 28, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    sunGroup.add(sunCorona);

    const sunEquatorialRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.04, 12, 64),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.4,
      })
    );
    sunEquatorialRing.rotation.x = Math.PI / 2.4;
    sunGroup.add(sunEquatorialRing);

    const sunArc = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.05, 10, 40, Math.PI * 0.65),
      new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        emissive: 0xea580c,
        emissiveIntensity: 0.7,
        roughness: 0.35,
      })
    );
    sunArc.rotation.z = 0.6;
    sunGroup.add(sunArc);
    scene.add(sunGroup);

    // Orbit ring tracks
    const createOrbitTrack = (radius: number) => {
      const track = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.025, radius + 0.025, 96),
        new THREE.MeshBasicMaterial({
          color: 0x334155,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        })
      );
      track.rotation.x = -Math.PI / 2;
      scene.add(track);
    };
    createOrbitTrack(6.4);
    createOrbitTrack(10.0);
    createOrbitTrack(14.5);

    // 2. TERRA + LUA (5-part composite group)
    const earthTex = createProceduralPlanetTexture(renderer, 'earth');
    const moonTex = createProceduralPlanetTexture(renderer, 'moon');
    const earthSystem = new THREE.Group();
    const earthGroup = new THREE.Group();
    const earthSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshStandardMaterial({
        map: earthTex,
        roughness: 0.38,
        metalness: 0.08,
      })
    );
    earthSphere.castShadow = !isSoftwareGl;
    earthSphere.receiveShadow = true;
    earthSphere.userData.planetId = 'terra';
    earthGroup.add(earthSphere);
    clickableMeshes.push(earthSphere);

    const earthNorthPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75, metalness: 0 })
    );
    earthNorthPole.position.y = 0.91;
    earthGroup.add(earthNorthPole);

    const earthAtmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.04, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    earthGroup.add(earthAtmosphere);

    // Satellite ring + body around Earth
    const satPivot = new THREE.Group();
    const satBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.1, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
    );
    satBody.position.set(1.32, 0.25, 0);
    const satPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.08, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.25 })
    );
    satPanel.position.copy(satBody.position);
    satPivot.add(satBody, satPanel);
    earthGroup.add(satPivot);

    // Moon
    const moonGroup = new THREE.Group();
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.27, 20, 20),
      new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.88, metalness: 0.02 })
    );
    moonMesh.position.set(1.95, 0.18, 0);
    moonMesh.userData.planetId = 'terra';
    moonGroup.add(moonMesh);
    earthSystem.add(earthGroup, moonGroup);
    scene.add(earthSystem);

    // 3. MARTE (4-part composite group)
    const marsTex = createProceduralPlanetTexture(renderer, 'mars');
    const marsGroup = new THREE.Group();
    const marsSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.72, 28, 28),
      new THREE.MeshStandardMaterial({ map: marsTex, roughness: 0.82, metalness: 0.05 })
    );
    marsSphere.userData.planetId = 'marte';
    marsGroup.add(marsSphere);
    clickableMeshes.push(marsSphere);

    const marsCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 })
    );
    marsCap.position.y = 0.56;
    marsGroup.add(marsCap);

    const olympusMons = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.18, 12),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.9 })
    );
    olympusMons.position.set(0.68, 0.14, 0.1);
    olympusMons.rotation.z = -Math.PI / 2.2;
    marsGroup.add(olympusMons);

    const phobos = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 })
    );
    phobos.position.set(1.22, 0.12, 0);
    marsGroup.add(phobos);
    scene.add(marsGroup);

    // 4. SATURNO (4-part composite group)
    const saturnTex = createProceduralPlanetTexture(renderer, 'saturn');
    const saturnGroup = new THREE.Group();
    const saturnSphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 32, 32),
      new THREE.MeshStandardMaterial({ map: saturnTex, roughness: 0.55, metalness: 0.08 })
    );
    saturnSphere.userData.planetId = 'saturno';
    saturnGroup.add(saturnSphere);
    clickableMeshes.push(saturnSphere);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.72, 2.22, 64),
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        side: THREE.DoubleSide,
        roughness: 0.45,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      })
    );
    innerRing.rotation.x = Math.PI / 2.4;
    innerRing.rotation.y = 0.22;
    innerRing.userData.planetId = 'saturno';
    saturnGroup.add(innerRing);
    clickableMeshes.push(innerRing);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.32, 2.75, 64),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        roughness: 0.55,
        metalness: 0.2,
        transparent: true,
        opacity: 0.68,
      })
    );
    outerRing.rotation.x = Math.PI / 2.4;
    outerRing.rotation.y = 0.22;
    saturnGroup.add(outerRing);

    const titanMoon = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.65 })
    );
    titanMoon.position.set(-2.95, 0.3, 0.8);
    saturnGroup.add(titanMoon);
    scene.add(saturnGroup);

    // 5. FOGUETE EXPLORADOR (Composite 6-part spacecraft)
    const rocketGroup = new THREE.Group();
    const rocketHull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.44, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.45 })
    );
    const rocketNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.2 })
    );
    rocketNose.position.y = 0.33;
    const rocketWindow = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.018, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.15 })
    );
    rocketWindow.position.set(0, 0.07, 0.12);
    const rocketNozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.25 })
    );
    rocketNozzle.position.y = -0.26;
    rocketGroup.add(rocketHull, rocketNose, rocketWindow, rocketNozzle);

    for (let f = 0; f < 3; f++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.16, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4, metalness: 0.2 })
      );
      const angle = (f * Math.PI * 2) / 3;
      fin.position.set(Math.sin(angle) * 0.15, -0.14, Math.cos(angle) * 0.15);
      fin.rotation.y = angle;
      rocketGroup.add(fin);
    }
    scene.add(rocketGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on pointer tap/click (ignoring drag)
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
        const hitPlanet = hits[0].object.userData.planetId as PlanetKey | undefined;
        if (hitPlanet) {
          setSelectedPlanet(hitPlanet);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    const clock = new THREE.Clock();
    let orbitTime = 0.6;
    const scheduler = createAfterDrawScheduler(renderer, isSoftwareGl);

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (isOrbitingRef.current) {
        orbitTime += dt;
      }

      // Update celestial bodies
      sunCore.rotation.y += dt * 0.18;
      sunEquatorialRing.rotation.z += dt * 0.25;
      sunArc.rotation.y -= dt * 0.22;

      const earthAngle = orbitTime * 0.45;
      earthSystem.position.set(Math.cos(earthAngle) * 6.4, 0, Math.sin(earthAngle) * 6.4);
      earthSphere.rotation.y += dt * 0.85;
      moonGroup.rotation.y = orbitTime * 1.4;
      satPivot.rotation.y = orbitTime * 2.1;

      const marsAngle = orbitTime * 0.28 + 2.1;
      marsGroup.position.set(Math.cos(marsAngle) * 10.0, 0, Math.sin(marsAngle) * 10.0);
      marsSphere.rotation.y += dt * 0.7;

      const saturnAngle = orbitTime * 0.16 + 4.3;
      saturnGroup.position.set(Math.cos(saturnAngle) * 14.5, 0, Math.sin(saturnAngle) * 14.5);
      saturnSphere.rotation.y += dt * 0.55;

      // Focus target & rocket orbit
      const focus = selectedPlanetRef.current;
      let camDist = 6.5;
      if (focus === 'sol') {
        _targetPos.set(0, 0, 0);
        camDist = 9.5;
      } else if (focus === 'terra') {
        _targetPos.copy(earthSystem.position);
        camDist = 5.4;
      } else if (focus === 'marte') {
        _targetPos.copy(marsGroup.position);
        camDist = 4.6;
      } else {
        _targetPos.copy(saturnGroup.position);
        camDist = 7.6;
      }

      // Rocket gracefully circles selected target
      const rAngle = clock.elapsedTime * 1.1;
      const rRadius = focus === 'sol' ? 3.5 : focus === 'saturno' ? 3.2 : 2.1;
      _rocketTarget.set(
        _targetPos.x + Math.cos(rAngle) * rRadius,
        _targetPos.y + Math.sin(rAngle * 1.3) * 0.65 + 0.6,
        _targetPos.z + Math.sin(rAngle) * rRadius
      );
      rocketGroup.position.x = THREE.MathUtils.damp(rocketGroup.position.x, _rocketTarget.x, 4, dt);
      rocketGroup.position.y = THREE.MathUtils.damp(rocketGroup.position.y, _rocketTarget.y, 4, dt);
      rocketGroup.position.z = THREE.MathUtils.damp(rocketGroup.position.z, _rocketTarget.z, 4, dt);
      rocketGroup.rotation.y = -rAngle;
      rocketGroup.rotation.z = Math.PI / 6;

      // Exponentially damped camera target & preset position
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetPos.x, 5, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetPos.y, 5, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetPos.z, 5, dt);

      if (transitionActiveRef.current) {
        _camGoal.set(_targetPos.x + camDist * 0.72, _targetPos.y + camDist * 0.42, _targetPos.z + camDist * 0.85);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.5, dt);
        if (camera.position.distanceTo(_camGoal) < 0.08) {
          transitionActiveRef.current = false;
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
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposeSceneResources(scene, renderer, [envTex, sunTex, earthTex, moonTex, marsTex, saturnTex]);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentFact = PLANETS[selectedPlanet];

  return (
    <div className="relative w-full h-[540px] sm:h-[600px] bg-slate-950 overflow-hidden rounded-xl border border-slate-800">
      {/* Dedicated isolated WebGL mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900 p-6 text-center text-white">
          <p className="font-display text-lg font-semibold">Contexto 3D pausado pelo dispositivo</p>
          <p className="mt-2 text-sm text-slate-300">
            Recarregue a página do navegador para restaurar o observatório espacial.
          </p>
        </div>
      )}

      {/* Top-Left Compact Fact Card (Solid dark rgba, zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm z-10 rounded-xl bg-slate-900/92 border border-slate-700/80 p-3.5 text-white shadow-lg">
        <div className="flex items-center justify-between gap-2 text-xs text-sky-300 font-medium">
          <span>Observatório 3D</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{currentFact.subtitle}</span>
        </div>
        <h2 className="mt-1 font-display text-lg font-bold text-white leading-tight">
          {currentFact.name}
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
          {currentFact.curiosity}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300 font-mono tabular-nums">
          <span>{currentFact.temperature}</span>
          <span aria-hidden="true">·</span>
          <span>{currentFact.orbitDuration}</span>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Unified, Solid rgba, zero backdrop-blur) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[94%] max-w-2xl flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-md bg-slate-900/95 border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors min-h-[32px] whitespace-nowrap shrink-0"
        >
          {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {dockCollapsed ? 'Mostrar Controles 3D' : 'Ocultar Controles'}
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-slate-900/95 border border-slate-700/90 p-2.5 shadow-xl flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Escolher astro">
              {(Object.keys(PLANETS) as PlanetKey[]).map((key) => {
                const active = selectedPlanet === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPlanet(key)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {key === 'sol'
                      ? 'Sol'
                      : key === 'terra'
                        ? 'Terra & Lua'
                        : key === 'marte'
                          ? 'Marte'
                          : 'Saturno'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsOrbiting((v) => !v)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-100 hover:bg-slate-700 text-xs font-medium whitespace-nowrap shrink-0"
              >
                {isOrbiting ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isOrbiting ? 'Pausar Órbita' : 'Girar Órbita'}
              </button>
              <button
                type="button"
                onClick={() => {
                  transitionActiveRef.current = true;
                  setSelectedPlanet('terra');
                }}
                aria-label="Centralizar câmera"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg bg-slate-800 text-slate-100 hover:bg-slate-700"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
