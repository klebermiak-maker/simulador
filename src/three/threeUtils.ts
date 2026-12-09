import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { WEBGL_LOST_EVENT } from '../utils/webglGuard';

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createStudioRenderer(
  container: HTMLElement,
  isSoftwareGl: boolean
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 260);
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent(WEBGL_LOST_EVENT));
  });
  return renderer;
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  const envTex = pmremGenerator.fromScene(env, 0.04).texture;
  scene.environment = envTex;
  env.dispose();
  pmremGenerator.dispose();
  return envTex;
}

export function createAfterDrawScheduler(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
) {
  let handleId = 0;
  let disposed = false;

  const schedule = (tickFn: () => void) => {
    if (disposed) return;
    if (!isSoftwareGl) {
      handleId = window.requestAnimationFrame(tickFn);
      return;
    }
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        handleId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        handleId = window.setTimeout(tickFn, 80);
      }
    };
    handleId = window.setTimeout(poll, 5);
  };

  const cancel = () => {
    disposed = true;
    window.cancelAnimationFrame(handleId);
    window.clearTimeout(handleId);
  };

  return { schedule, cancel };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.18)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralPlanetTexture(
  renderer: THREE.WebGLRenderer,
  variant: 'sun' | 'earth' | 'mars' | 'saturn' | 'moon'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'sun') {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(0.5, '#fbbf24');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 160; i++) {
      const x = (i * 73) % 512;
      const y = (i * 41) % 256;
      const r = 6 + (i % 14);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.32)' : 'rgba(234, 88, 12, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 'earth') {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 512, 256);
    // Stylized continents
    ctx.fillStyle = '#16a34a';
    const patches = [
      [110, 120, 48, 34],
      [135, 165, 32, 42],
      [255, 95, 55, 30],
      [270, 145, 36, 40],
      [370, 105, 62, 42],
      [410, 178, 28, 22],
    ];
    patches.forEach(([x, y, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });
    // Cloud wisps
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 59) % 512, 32 + ((i * 37) % 192), 28, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 'mars') {
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(154, 52, 18, 0.45)' : 'rgba(251, 146, 60, 0.28)';
      ctx.beginPath();
      ctx.ellipse((i * 67) % 512, (i * 29) % 256, 14 + (i % 18), 8 + (i % 10), 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === 'saturn') {
    const bands = ['#fde68a', '#f59e0b', '#fcd34d', '#d97706', '#fef3c7', '#eab308', '#f59e0b'];
    const bandHeight = 256 / bands.length;
    bands.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, idx * bandHeight, 512, bandHeight + 1);
    });
  } else {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.beginPath();
      ctx.arc((i * 83) % 512, (i * 47) % 256, 4 + (i % 10), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createSurfaceGrainTexture(
  renderer: THREE.WebGLRenderer,
  baseHex: string,
  speckHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = speckHex;
  for (let i = 0; i < 400; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillRect(x, y, 3, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function disposeSceneResources(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  extraTextures: THREE.Texture[] = []
): void {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        const std = mat as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        if (std.roughnessMap) std.roughnessMap.dispose();
        if (std.bumpMap) std.bumpMap.dispose();
        mat.dispose();
      });
    }
  });
  extraTextures.forEach((t) => t.dispose());
  renderer.dispose();
}
