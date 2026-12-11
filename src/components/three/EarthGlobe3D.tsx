import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ChevronDown,
  ChevronUp,
  Cloud,
  Compass,
  Globe,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { createRealisticEarthTexturePack } from '../../three/realisticEarthTextures';
import {
  applyStudioEnvironment,
  createAfterDrawScheduler,
  createContactShadowTexture,
  createStudioRenderer,
  detectSoftwareGl,
  disposeSceneResources,
} from '../../three/threeUtils';

export type ContinentKey = 'brasil' | 'africa' | 'europa' | 'asia' | 'oceania' | 'antartida';

interface ContinentInfo {
  id: ContinentKey;
  name: string;
  regionLabel: string;
  lat: number;
  lon: number;
  pinColor: number;
  fact: string;
  climate: string;
}

const CONTINENTS: ContinentInfo[] = [
  {
    id: 'brasil',
    name: 'Brasil · América do Sul',
    regionLabel: 'Hemisfério Sul · América do Sul',
    lat: -14,
    lon: -52,
    pinColor: 0x22c55e,
    fact: 'O Brasil é o maior país da América do Sul, banhado pelo Oceano Atlântico e cortado pela Linha do Equador.',
    climate: 'Predominantemente tropical, com florestas, praias e rios gigantes como o Amazonas.',
  },
  {
    id: 'africa',
    name: 'África',
    regionLabel: 'Cortada pela Linha do Equador',
    lat: 4,
    lon: 20,
    pinColor: 0xf59e0b,
    fact: 'A África abriga o maior deserto quente do mundo (Saara), grandes savanas e o famoso Rio Nilo.',
    climate: 'Climas quentes, alternando áreas de deserto, savana e florestas tropicais.',
  },
  {
    id: 'europa',
    name: 'Europa',
    regionLabel: 'Hemisfério Norte',
    lat: 48,
    lon: 12,
    pinColor: 0x38bdf8,
    fact: 'Mesmo sendo um continente pequeno em área, a Europa reúne mais de 40 países e cadeias de montanhas como os Alpes.',
    climate: 'Estações do ano bem marcadas, com invernos frios e verões amenos.',
  },
  {
    id: 'asia',
    name: 'Ásia',
    regionLabel: 'Maior continente da Terra',
    lat: 34,
    lon: 96,
    pinColor: 0xf43f5e,
    fact: 'A Ásia é o maior e mais populoso continente do planeta, onde fica o Monte Everest, o pico mais alto do mundo.',
    climate: 'Extremamente variado: das montanhas nevadas do Himalaia até florestas tropicais.',
  },
  {
    id: 'oceania',
    name: 'Oceania',
    regionLabel: 'Hemisfério Sul · Oceano Pacífico',
    lat: -25,
    lon: 134,
    pinColor: 0xa855f7,
    fact: 'A Oceania reúne a Austrália, a Nova Zelândia e milhares de ilhas no Oceano Pacífico, além da Grande Barreira de Corais e animais como cangurus e coalas.',
    climate: 'Tropical nas ilhas do Pacífico e seco no interior da Austrália, com litoral ameno.',
  },
  {
    id: 'antartida',
    name: 'Antártida',
    regionLabel: 'Polo Sul Geográfico',
    lat: -78,
    lon: 20,
    pinColor: 0xe2e8f0,
    fact: 'O continente gelado do Polo Sul guarda a maior reserva de água doce congelada da Terra e é casa dos pinguins.',
    climate: 'Clima polar muito frio, com gelo permanente durante o ano inteiro.',
  },
];

interface EarthGlobe3DProps {
  onInspectGlobe: (continent: ContinentKey, hourOfDay: number) => void;
}

const EARTH_RADIUS = 2.04;
const GLOBE_CENTER_Y = 3.1;
const AXIAL_TILT_RAD = THREE.MathUtils.degToRad(23.5);
const SUN_DIR = new THREE.Vector3(0.84, 0.24, 0.48).normalize();

const UP_VEC = new THREE.Vector3(0, 1, 0);
const SCRATCH_CAM_POS = new THREE.Vector3();
const SCRATCH_CAM_TARGET = new THREE.Vector3();
const SCRATCH_PIN_WORLD = new THREE.Vector3();
const SCRATCH_GLOBE_CENTER = new THREE.Vector3(0, GLOBE_CENTER_Y, 0);
const SCRATCH_WORLD_NORMAL = new THREE.Vector3();

function latLonToSpherePos(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const u = (lonDeg + 180) / 360;
  const phi = u * Math.PI * 2;
  const theta = THREE.MathUtils.degToRad(90 - latDeg);
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

// Shader para luzes urbanas douradas que aparecem automaticamente apenas no hemisfério noturno
function createNightLightsMaterial(cityLightsMap: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLightsMap: { value: cityLightsMap },
      uSunDir: { value: SUN_DIR.clone() },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uLightsMap;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        vec3 n = normalize(vWorldNormal);
        float sunDot = dot(n, normalize(uSunDir));
        // Aparece suavemente a partir do anoitecer até a noite profunda
        float nightMask = smoothstep(0.14, -0.22, sunDot);
        vec3 lights = texture2D(uLightsMap, vUv).rgb * nightMask * 1.45;
        float alpha = clamp(max(lights.r, max(lights.g, lights.b)), 0.0, 1.0);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(lights, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

// Shader de dispersão atmosférica Rayleigh (borda azul iluminada + crepúsculo alaranjado no terminador)
function createAtmosphereHaloMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: SUN_DIR.clone() },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        // Efeito Fresnel na borda externa (BackSide tem normal apontando para fora)
        float rim = clamp(0.68 - dot(n, viewDir), 0.0, 1.0);
        float glow = pow(rim, 3.2);
        float sunDot = dot(n, normalize(uSunDir));
        float dayFactor = smoothstep(-0.35, 0.45, sunDot);
        float twilightBand = exp(-pow((sunDot - 0.02) * 5.2, 2.0));

        vec3 daySky = vec3(0.28, 0.66, 1.0);
        vec3 sunsetHue = vec3(1.0, 0.56, 0.24);
        vec3 col = mix(daySky, sunsetHue, twilightBand * 0.48);

        float intensity = glow * (0.14 + dayFactor * 0.88);
        gl_FragColor = vec4(col * intensity, intensity);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

// Brilho suave na borda frontal (limb scattering realista visto do espaço)
function createAtmosphereLimbMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSunDir: { value: SUN_DIR.clone() },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vWorldNormal);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.6);
        float sunDot = dot(n, normalize(uSunDir));
        float dayFactor = smoothstep(-0.2, 0.45, sunDot);
        float twilight = exp(-pow((sunDot - 0.02) * 6.0, 2.0));

        vec3 skyBlue = vec3(0.32, 0.72, 1.0);
        vec3 sunset = vec3(1.0, 0.52, 0.22);
        vec3 color = mix(skyBlue, sunset, twilight * 0.42);
        float alpha = fresnel * (0.08 + dayFactor * 0.52);
        gl_FragColor = vec4(color * alpha, alpha);
      }
    `,
    side: THREE.FrontSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

export const EarthGlobe3D: React.FC<EarthGlobe3DProps> = ({ onInspectGlobe }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedContinent, setSelectedContinent] = useState<ContinentKey>('brasil');
  const [solarHour, setSolarHour] = useState<number>(12);
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [showClouds, setShowClouds] = useState<boolean>(true);
  const [showGridLines, setShowGridLines] = useState<boolean>(true);
  const [dayPhase, setDayPhase] = useState<'dia' | 'crepúsculo' | 'noite'>('dia');
  const [dockOpen, setDockOpen] = useState<boolean>(true);

  const selectedRef = useRef<ContinentKey>('brasil');
  const solarHourRef = useRef<number>(12);
  const autoSpinRef = useRef<boolean>(false);
  const showCloudsRef = useRef<boolean>(true);
  const showGridLinesRef = useRef<boolean>(true);
  const dayPhaseRef = useRef<'dia' | 'crepúsculo' | 'noite'>('dia');
  const onInspectRef = useRef(onInspectGlobe);
  const resetCamRef = useRef<() => void>(() => {});
  const focusContinentRef = useRef<(key: ContinentKey) => void>(() => {});

  useEffect(() => {
    onInspectRef.current = onInspectGlobe;
  }, [onInspectGlobe]);

  useEffect(() => {
    selectedRef.current = selectedContinent;
  }, [selectedContinent]);

  useEffect(() => {
    solarHourRef.current = solarHour;
  }, [solarHour]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    showCloudsRef.current = showClouds;
  }, [showClouds]);

  useEffect(() => {
    showGridLinesRef.current = showGridLines;
  }, [showGridLines]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060d1c);

    const envTex = applyStudioEnvironment(renderer, scene);
    scene.environmentIntensity = 0.22;

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      90
    );
    camera.position.set(4.8, 4.05, 6.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.8;
    controls.maxDistance = 12.2;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 2.9, 0);
    controls.update();

    // Iluminação física realista: luz solar intensa quente + sombra fria azulada do espaço
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x070d19, 0.16);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff9ed, 3.6);
    sunLight.position.copy(SUN_DIR).multiplyScalar(16);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 32;
    sunLight.shadow.camera.left = -5;
    sunLight.shadow.camera.right = 5;
    sunLight.shadow.camera.top = 6;
    sunLight.shadow.camera.bottom = -2;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const spaceBounce = new THREE.DirectionalLight(0x38bdf8, 0.28);
    spaceBounce.position.set(-9, 3, -7);
    scene.add(spaceBounce);

    // Campo estelar realista com variação sutil de cor (azuis, brancas e douradas)
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xe0f2fe),
      new THREE.Color(0xf8fafc),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0xbfdbfe),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 26 + (i % 16);
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - 2 * (((i * 37 + 13) % 100) / 100));
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) + 1.5;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      const bright = 0.55 + ((i * 29) % 45) / 100;
      starColors[i * 3] = c.r * bright;
      starColors[i * 3 + 1] = c.g * bright;
      starColors[i * 3 + 2] = c.b * bright;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Gera todo o pacote PBR realista da Terra em alta definição procedural
    const texPack = createRealisticEarthTexturePack(renderer, isSoftwareGl);

    // Mesa escolar escura fosca sob o pedestal + sombra de contato suave
    const deskMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.7, 0.28, 48),
      new THREE.MeshStandardMaterial({ color: 0x111a2c, roughness: 0.86, metalness: 0.08 })
    );
    deskMesh.position.y = -0.14;
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    const contactShadowTex = createContactShadowTexture();
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.9, 3.9),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.01;
    scene.add(contactShadow);

    // Sol visual luminoso com coroa suave indicando de onde vêm os raios solares
    const sunOrbGroup = new THREE.Group();
    sunOrbGroup.position.copy(SUN_DIR).multiplyScalar(7.2);
    sunOrbGroup.position.y += 2.2;
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.7,
        roughness: 0.25,
      })
    );
    sunOrbGroup.add(sunCore);
    const sunInnerCorona = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunOrbGroup.add(sunInnerCorona);
    const sunOuterCorona = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 24, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunOrbGroup.add(sunOuterCorona);
    scene.add(sunOrbGroup);

    // ===== PEDESTAL DE MADEIRA NOGUEIRA + ARCO MERIDIANO DE LATÃO ESCOVADO =====
    const standGroup = new THREE.Group();
    scene.add(standGroup);

    const woodMat = new THREE.MeshStandardMaterial({
      map: texPack.woodGrainMap,
      roughness: 0.34,
      metalness: 0.06,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd9a841,
      roughness: 0.2,
      metalness: 0.9,
    });

    const baseProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.42, 0.0),
      new THREE.Vector2(1.42, 0.13),
      new THREE.Vector2(1.26, 0.22),
      new THREE.Vector2(1.14, 0.34),
      new THREE.Vector2(0.54, 0.46),
      new THREE.Vector2(0.33, 0.62),
      new THREE.Vector2(0.24, 0.78),
      new THREE.Vector2(0.0, 0.78),
    ];
    const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 48), woodMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    standGroup.add(baseMesh);

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 14, 36), brassMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 0.74;
    standGroup.add(collarRing);

    const neckPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.42, 24), brassMat);
    neckPost.position.y = 0.92;
    neckPost.castShadow = true;
    standGroup.add(neckPost);

    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), brassMat);
    bracket.position.set(0, 1.05, 0);
    standGroup.add(bracket);

    // Grupo inclinado em 23.5° (Inclinação real do eixo da Terra)
    const tiltGroup = new THREE.Group();
    tiltGroup.position.set(0, GLOBE_CENTER_Y, 0);
    tiltGroup.rotation.z = -AXIAL_TILT_RAD;
    standGroup.add(tiltGroup);

    const meridianRadius = EARTH_RADIUS + 0.22;
    const meridianArc = new THREE.Mesh(
      new THREE.TorusGeometry(meridianRadius, 0.06, 16, 64, Math.PI),
      brassMat
    );
    meridianArc.rotation.z = -Math.PI / 2;
    meridianArc.castShadow = true;
    tiltGroup.add(meridianArc);

    // Marcações de grau gravadas ao longo do arco meridiano de latão
    const tickGeo = new THREE.BoxGeometry(0.14, 0.022, 0.14);
    for (let deg = -75; deg <= 75; deg += 15) {
      const rad = THREE.MathUtils.degToRad(deg);
      const tick = new THREE.Mesh(tickGeo, brassMat);
      tick.position.set(Math.cos(rad) * meridianRadius, Math.sin(rad) * meridianRadius, 0);
      tick.rotation.z = rad;
      tiltGroup.add(tick);
    }

    // Eixo polar de latão + pinos nos Polos Norte e Sul
    const axisRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, (EARTH_RADIUS + 0.24) * 2, 16),
      brassMat
    );
    tiltGroup.add(axisRod);

    [EARTH_RADIUS + 0.24, -(EARTH_RADIUS + 0.24)].forEach((py) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), brassMat);
      cap.position.y = py;
      tiltGroup.add(cap);
    });

    // ===== PLANETA TERRA REALISTA EM CAMADAS PBR =====
    const earthSpinGroup = new THREE.Group();
    tiltGroup.add(earthSpinGroup);

    const sphereSegW = isSoftwareGl ? 64 : 96;
    const sphereSegH = isSoftwareGl ? 44 : 64;

    // 1. Crosta + Oceanos com Albedo PBR, Roughness Map (oceano reflexivo / terra fosca) e Bump Map (cordilheiras)
    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS, sphereSegW, sphereSegH),
      new THREE.MeshStandardMaterial({
        map: texPack.albedoMap,
        roughnessMap: texPack.roughnessMap,
        roughness: 1.0,
        metalness: 0.04,
        bumpMap: texPack.bumpMap,
        bumpScale: 0.048,
      })
    );
    earthMesh.castShadow = true;
    earthMesh.receiveShadow = true;
    earthSpinGroup.add(earthMesh);

    // 2. Luzes das Cidades no lado da Noite (aparece automaticamente na sombra)
    const nightLightsMat = createNightLightsMaterial(texPack.cityLightsMap);
    const nightLightsMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS + 0.005, sphereSegW, sphereSegH),
      nightLightsMat
    );
    earthSpinGroup.add(nightLightsMesh);

    // 3. Linhas Geográficas Pedagógicas (Equador, Trópicos e Meridianos — opcional)
    const gridOverlayMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS + 0.012, 64, 44),
      new THREE.MeshBasicMaterial({
        map: texPack.gridOverlayMap,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    earthSpinGroup.add(gridOverlayMesh);

    // 4. Camada Tridimensional de Nuvens Atmosféricas em movimento independente
    const cloudsMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS + 0.032, sphereSegW, sphereSegH),
      new THREE.MeshStandardMaterial({
        map: texPack.cloudsMap,
        transparent: true,
        opacity: 0.9,
        roughness: 0.94,
        metalness: 0.0,
        depthWrite: false,
      })
    );
    earthSpinGroup.add(cloudsMesh);

    // 5. Atmosfera Rayleigh Realista (Limb interno + Halo externo com crepúsculo no terminador)
    const limbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS + 0.046, 56, 40),
      createAtmosphereLimbMaterial()
    );
    tiltGroup.add(limbMesh);

    const haloMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS + 0.145, 56, 40),
      createAtmosphereHaloMaterial()
    );
    tiltGroup.add(haloMesh);

    // Marcadores 3D clicáveis nos 5 continentes (acima da camada de nuvens)
    const clickablePins: THREE.Object3D[] = [];
    const pinGroups: Record<ContinentKey, THREE.Group> = {} as Record<ContinentKey, THREE.Group>;
    const pinRings: Record<ContinentKey, THREE.Mesh> = {} as Record<ContinentKey, THREE.Mesh>;

    CONTINENTS.forEach((cont) => {
      const surfacePos = latLonToSpherePos(cont.lat, cont.lon, EARTH_RADIUS + 0.02);
      const normal = surfacePos.clone().normalize();

      const pinGroup = new THREE.Group();
      pinGroup.position.copy(surfacePos);
      pinGroup.quaternion.setFromUnitVectors(UP_VEC, normal);
      pinGroup.userData.continentId = cont.id;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.22, 10), brassMat);
      stem.position.y = 0.11;
      stem.userData.continentId = cont.id;
      pinGroup.add(stem);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.098, 18, 18),
        new THREE.MeshStandardMaterial({
          color: cont.pinColor,
          emissive: cont.pinColor,
          emissiveIntensity: 0.4,
          roughness: 0.25,
          metalness: 0.2,
        })
      );
      head.position.y = 0.23;
      head.userData.continentId = cont.id;
      pinGroup.add(head);

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 0.18;
      hitMesh.userData.continentId = cont.id;
      pinGroup.add(hitMesh);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.022, 10, 24),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: cont.id === 'brasil' ? 0.95 : 0.25,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.035;
      pinGroup.add(ring);

      earthSpinGroup.add(pinGroup);
      clickablePins.push(head, stem, hitMesh);
      pinGroups[cont.id] = pinGroup;
      pinRings[cont.id] = ring;
    });

    const computeSpinForHour = (hour: number) => {
      return -0.25 + ((hour - 12) / 24) * Math.PI * 2;
    };
    earthSpinGroup.rotation.y = computeSpinForHour(solarHourRef.current);

    let transitioning = false;
    const goalCamPos = new THREE.Vector3(4.8, 4.05, 6.1);
    const goalTarget = new THREE.Vector3(0, 2.9, 0);

    controls.addEventListener('start', () => {
      transitioning = false;
    });

    const focusContinent = (key: ContinentKey) => {
      const pinGroup = pinGroups[key];
      if (!pinGroup) return;
      earthSpinGroup.updateMatrixWorld(true);
      pinGroup.getWorldPosition(SCRATCH_PIN_WORLD);
      SCRATCH_WORLD_NORMAL.subVectors(SCRATCH_PIN_WORLD, SCRATCH_GLOBE_CENTER).normalize();
      goalCamPos.copy(SCRATCH_GLOBE_CENTER).addScaledVector(SCRATCH_WORLD_NORMAL, 6.4);
      goalCamPos.y = THREE.MathUtils.clamp(goalCamPos.y + 0.55, 1.4, 6.8);
      goalTarget.copy(SCRATCH_GLOBE_CENTER).lerp(SCRATCH_PIN_WORLD, 0.22);
      transitioning = true;
    };

    focusContinentRef.current = focusContinent;

    resetCamRef.current = () => {
      goalCamPos.set(4.8, 4.05, 6.1);
      goalTarget.set(0, 2.9, 0);
      transitioning = true;
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickablePins, false);
      if (hits.length > 0) {
        const contId = hits[0].object.userData.continentId as ContinentKey | undefined;
        if (contId) {
          setSelectedContinent(contId);
          focusContinent(contId);
          onInspectRef.current(contId, solarHourRef.current);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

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
    let hourAccumulator = solarHourRef.current;

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (autoSpinRef.current) {
        hourAccumulator = (hourAccumulator + dt * 1.65) % 24;
        solarHourRef.current = hourAccumulator;
        earthSpinGroup.rotation.y = computeSpinForHour(hourAccumulator);
      } else {
        hourAccumulator = solarHourRef.current;
        const targetSpin = computeSpinForHour(solarHourRef.current);
        earthSpinGroup.rotation.y = THREE.MathUtils.damp(
          earthSpinGroup.rotation.y,
          targetSpin,
          7,
          dt
        );
      }

      // Deriva suave das nuvens atmosféricas em tempo real
      cloudsMesh.visible = showCloudsRef.current;
      if (showCloudsRef.current) {
        cloudsMesh.rotation.y += dt * 0.018;
      }
      gridOverlayMesh.visible = showGridLinesRef.current;

      CONTINENTS.forEach((cont) => {
        const ring = pinRings[cont.id];
        const isActive = selectedRef.current === cont.id;
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = isActive ? 0.95 : 0.22;
        const scale = isActive ? 1.12 + Math.sin(t * 4) * 0.1 : 0.85;
        ring.scale.setScalar(scale);
      });

      const activePin = pinGroups[selectedRef.current];
      if (activePin) {
        earthSpinGroup.updateMatrixWorld(true);
        activePin.getWorldPosition(SCRATCH_PIN_WORLD);
        SCRATCH_WORLD_NORMAL.subVectors(SCRATCH_PIN_WORLD, SCRATCH_GLOBE_CENTER).normalize();
        const dot = SCRATCH_WORLD_NORMAL.dot(SUN_DIR);
        const nextPhase: 'dia' | 'crepúsculo' | 'noite' =
          dot > 0.12 ? 'dia' : dot < -0.12 ? 'noite' : 'crepúsculo';
        if (nextPhase !== dayPhaseRef.current) {
          dayPhaseRef.current = nextPhase;
          setDayPhase(nextPhase);
        }
      }

      if (transitioning) {
        SCRATCH_CAM_POS.copy(goalCamPos);
        SCRATCH_CAM_TARGET.copy(goalTarget);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, SCRATCH_CAM_POS.x, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, SCRATCH_CAM_POS.y, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, SCRATCH_CAM_POS.z, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, SCRATCH_CAM_TARGET.x, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, SCRATCH_CAM_TARGET.y, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, SCRATCH_CAM_TARGET.z, 5, dt);
        if (
          camera.position.distanceTo(SCRATCH_CAM_POS) < 0.08 &&
          controls.target.distanceTo(SCRATCH_CAM_TARGET) < 0.08
        ) {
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
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      disposeSceneResources(scene, renderer, [
        envTex,
        contactShadowTex,
        texPack.albedoMap,
        texPack.roughnessMap,
        texPack.bumpMap,
        texPack.cloudsMap,
        texPack.cityLightsMap,
        texPack.gridOverlayMap,
        texPack.woodGrainMap,
      ]);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentContinent = CONTINENTS.find((c) => c.id === selectedContinent) || CONTINENTS[0];

  const handleSelectContinent = (key: ContinentKey) => {
    setSelectedContinent(key);
    focusContinentRef.current(key);
    onInspectGlobe(key, solarHour);
  };

  const handleHourChange = (nextHour: number) => {
    setAutoSpin(false);
    setSolarHour(nextHour);
    onInspectGlobe(selectedContinent, nextHour);
  };

  const formattedHour = `${String(Math.floor(solarHour) % 24).padStart(2, '0')}h`;

  return (
    <div className="relative w-full h-full min-h-[420px] overflow-hidden bg-slate-950 select-none">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Globo Terrestre 3D realista com relevo, oceanos, nuvens, luzes noturnas e atmosfera"
      />

      {/* Cartão superior compacto (solid surface, zero backdrop-filter sobre WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 sm:right-auto sm:max-w-sm">
        <div className="pointer-events-auto rounded-xl bg-slate-900/95 border border-slate-700 p-3.5 text-slate-100 shadow-lg">
          <div className="flex items-center justify-between gap-2 text-xs text-sky-300 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{currentContinent.regionLabel}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                dayPhase === 'dia'
                  ? 'text-amber-300'
                  : dayPhase === 'noite'
                    ? 'text-indigo-300'
                    : 'text-orange-300'
              }`}
            >
              {dayPhase === 'noite' ? (
                <Moon className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sun className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {dayPhase === 'dia'
                  ? 'Agora é Dia'
                  : dayPhase === 'noite'
                    ? 'Agora é Noite'
                    : 'Amanhecendo / Entardecendo'}
              </span>
            </span>
          </div>

          <h3 className="mt-1 font-display text-lg font-bold text-white leading-tight">
            {currentContinent.name}
          </h3>
          <p className="mt-1 text-xs text-slate-200 leading-relaxed">{currentContinent.fact}</p>
          <p className="mt-1.5 text-[11px] text-slate-300 border-t border-slate-700/80 pt-1.5">
            Clima: {currentContinent.climate}
          </p>
        </div>
      </div>

      {/* Painel inferior recolhível */}
      <div className="absolute bottom-3 left-3 right-3 flex justify-center pointer-events-none">
        <div className="pointer-events-auto w-full max-w-2xl rounded-xl bg-slate-900/95 border border-slate-700 text-white shadow-xl">
          <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800">
            <span className="text-xs font-semibold text-slate-200">
              Controles do Globo · Continentes, Nuvens e Rotação Solar
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => resetCamRef.current()}
                className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Resetar</span>
              </button>
              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                aria-expanded={dockOpen}
                aria-label={dockOpen ? 'Recolher controles do globo' : 'Mostrar controles do globo'}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                {dockOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {dockOpen && (
            <div className="p-3 space-y-3">
              {/* Seleção de continentes + Camadas visuais (Nuvens / Linhas) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {CONTINENTS.map((cont) => {
                    const active = selectedContinent === cont.id;
                    return (
                      <button
                        key={cont.id}
                        type="button"
                        onClick={() => handleSelectContinent(cont.id)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-sky-600 text-white shadow-sm'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {cont.id === 'brasil' ? 'Brasil' : cont.name}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowClouds((v) => !v)}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      showClouds
                        ? 'bg-sky-900/90 border border-sky-500/60 text-sky-100'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>Nuvens</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGridLines((v) => !v)}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      showGridLines
                        ? 'bg-amber-900/70 border border-amber-500/50 text-amber-100'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Equador</span>
                  </button>
                </div>
              </div>

              {/* Controle da Hora Solar (Rotação Dia e Noite) */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2.5 flex-1">
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <label
                    htmlFor="globe-solar-hour"
                    className="text-xs font-semibold text-slate-200 whitespace-nowrap"
                  >
                    Rotação (Hora no Brasil):
                  </label>
                  <input
                    id="globe-solar-hour"
                    type="range"
                    min={0}
                    max={23}
                    step={1}
                    value={Math.floor(solarHour)}
                    onChange={(e) => handleHourChange(Number(e.target.value))}
                    className="flex-1 accent-amber-400 h-2 cursor-pointer"
                  />
                  <span className="font-mono tabular-nums text-xs font-bold text-amber-300 w-9 text-right shrink-0">
                    {formattedHour}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAutoSpin((v) => !v);
                    onInspectGlobe(selectedContinent, solarHour);
                  }}
                  className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    autoSpin
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                  }`}
                >
                  {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoSpin ? 'Pausar Giro' : 'Girar Terra'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
