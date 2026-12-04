import * as THREE from 'three';

export interface RealisticEarthTexturePack {
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudsMap: THREE.CanvasTexture;
  cityLightsMap: THREE.CanvasTexture;
  gridOverlayMap: THREE.CanvasTexture;
  woodGrainMap: THREE.CanvasTexture;
}

// Fast deterministic 2D value noise + fBm for organic coastlines, biomes, mountains, and clouds
function hash2D(ix: number, iy: number, seed: number): number {
  let n = ix * 374761393 + iy * 668265263 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// Seamless horizontally wrapping 2D noise (periodX wraps around longitude!)
function valueNoise2DWrap(x: number, y: number, periodX: number, seed: number): number {
  const ix0 = Math.floor(x);
  const iy0 = Math.floor(y);
  const fx = smoothstep(x - ix0);
  const fy = smoothstep(y - iy0);

  const wx0 = ((ix0 % periodX) + periodX) % periodX;
  const wx1 = (wx0 + 1) % periodX;
  const wy0 = iy0;
  const wy1 = iy0 + 1;

  const v00 = hash2D(wx0, wy0, seed);
  const v10 = hash2D(wx1, wy0, seed);
  const v01 = hash2D(wx0, wy1, seed);
  const v11 = hash2D(wx1, wy1, seed);

  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
}

function fbmWrap(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2DWrap(u * fx, v * fy, fx, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

function lonToX(lon: number, w: number): number {
  return ((lon + 180) / 360) * w;
}

function latToY(lat: number, h: number): number {
  return ((90 - lat) / 180) * h;
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  coords: [number, number][],
  w: number,
  h: number
) {
  ctx.beginPath();
  coords.forEach(([lat, lon], idx) => {
    const x = lonToX(lon, w);
    const y = latToY(lat, h);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}

// Detailed continent masks + mountain ridges rendered onto an offscreen guide canvas
function buildContinentGuideCanvas(w: number, h: number): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // Softly feathered coastlines let noise sculpt hyper-organic bays and peninsulas
  ctx.filter = 'blur(5px)';
  ctx.fillStyle = '#ffffff';

  // América do Norte (detalhada com Alasca, Canadá, EUA, México, Flórida, Califórnia)
  drawPoly(
    ctx,
    [
      [71, -158],
      [69, -135],
      [68, -110],
      [62, -94],
      [54, -84],
      [59, -78],
      [62, -74],
      [54, -57],
      [46, -61],
      [43, -66],
      [41, -72],
      [35, -75],
      [25, -80],
      [28, -82],
      [30, -88],
      [26, -97],
      [19, -96],
      [21, -87],
      [15, -84],
      [9, -78],
      [8, -82],
      [14, -92],
      [19, -104],
      [24, -110],
      [32, -117],
      [40, -124],
      [49, -125],
      [58, -137],
      [60, -148],
      [55, -162],
      [62, -166],
      [68, -165],
    ],
    w,
    h
  );

  // Arquipélago Ártico + Groenlândia + Islândia + Cuba
  drawPoly(
    ctx,
    [
      [82, -32],
      [78, -18],
      [70, -22],
      [60, -43],
      [64, -52],
      [73, -57],
      [79, -68],
      [83, -46],
    ],
    w,
    h
  );
  drawPoly(ctx, [[66, -24], [66, -14], [63, -15], [64, -23]], w, h); // Islândia
  drawPoly(ctx, [[23, -84], [22, -76], [20, -74], [20, -79], [22, -83]], w, h); // Cuba
  drawPoly(ctx, [[75, -96], [76, -80], [68, -70], [64, -76], [70, -90]], w, h); // Ilha Baffin

  // América do Sul (contorno fiel do Brasil, Nordeste, Bacia do Prata, Patagônia, Andes)
  drawPoly(
    ctx,
    [
      [11, -75],
      [11, -68],
      [9, -61],
      [5, -52],
      [0, -49],
      [-2, -44],
      [-5, -35],
      [-10, -36],
      [-16, -39],
      [-22, -41],
      [-24, -46],
      [-30, -50],
      [-35, -54],
      [-39, -62],
      [-46, -66],
      [-54, -68],
      [-55, -72],
      [-47, -75],
      [-38, -73],
      [-28, -71],
      [-18, -71],
      [-12, -77],
      [-5, -81],
      [2, -79],
      [8, -77],
    ],
    w,
    h
  );

  // Europa (Ibéria, França, Itália, Balcãs, Escandinávia, Ilhas Britânicas)
  drawPoly(
    ctx,
    [
      [71, 26],
      [69, 44],
      [64, 58],
      [54, 58],
      [46, 46],
      [42, 41],
      [41, 29],
      [37, 24],
      [40, 20],
      [45, 14],
      [41, 17],
      [38, 16],
      [41, 12],
      [44, 8],
      [43, 3],
      [36, -5],
      [37, -9],
      [43, -9],
      [48, -4],
      [51, 2],
      [54, 8],
      [57, 10],
      [56, 15],
      [60, 18],
      [66, 22],
      [61, 12],
      [59, 6],
      [64, 10],
      [69, 17],
    ],
    w,
    h
  );
  drawPoly(ctx, [[58, -6], [58, -2], [51, 1], [50, -5], [54, -5]], w, h); // Grã-Bretanha
  drawPoly(ctx, [[55, -10], [55, -6], [52, -7], [52, -10]], w, h); // Irlanda

  // África (Marrocos, Saara, Golfo da Guiné, Chifre da África, Cabo, Madagascar)
  drawPoly(
    ctx,
    [
      [35, -6],
      [37, 10],
      [32, 16],
      [31, 32],
      [22, 37],
      [12, 44],
      [11, 51],
      [2, 45],
      [-5, 39],
      [-15, 40],
      [-25, 33],
      [-34, 24],
      [-34, 18],
      [-24, 14],
      [-14, 12],
      [-4, 10],
      [4, 9],
      [5, 2],
      [5, -8],
      [11, -16],
      [16, -17],
      [22, -16],
      [29, -11],
    ],
    w,
    h
  );
  drawPoly(ctx, [[-12, 49], [-18, 49], [-25, 46], [-24, 44], [-15, 46]], w, h); // Madagascar

  // Ásia (Oriente Médio, Sibéria, Índia, Sudeste Asiático, China, Coreia, Kamchatka)
  drawPoly(
    ctx,
    [
      [73, 68],
      [76, 104],
      [72, 138],
      [68, 176],
      [60, 166],
      [52, 156],
      [58, 148],
      [52, 141],
      [43, 134],
      [38, 128],
      [35, 127],
      [39, 122],
      [35, 120],
      [30, 122],
      [22, 114],
      [19, 106],
      [10, 107],
      [13, 100],
      [4, 102],
      [9, 98],
      [16, 97],
      [22, 91],
      [16, 81],
      [8, 77],
      [16, 73],
      [24, 68],
      [25, 58],
      [29, 49],
      [22, 59],
      [13, 45],
      [22, 39],
      [31, 34],
      [37, 27],
      [41, 29],
      [42, 41],
      [47, 48],
      [56, 58],
      [66, 62],
    ],
    w,
    h
  );

  // Japão, Filipinas, Indonésia, Nova Guiné, Sri Lanka
  drawPoly(ctx, [[44, 145], [40, 142], [34, 137], [31, 131], [36, 136], [42, 140]], w, h); // Japão
  drawPoly(ctx, [[18, 121], [15, 123], [8, 126], [7, 122], [13, 120]], w, h); // Filipinas
  drawPoly(ctx, [[5, 96], [-5, 105], [-7, 114], [-8, 108], [-1, 101]], w, h); // Sumatra + Java
  drawPoly(ctx, [[6, 116], [1, 118], [-3, 115], [-2, 110], [3, 111]], w, h); // Bornéu
  drawPoly(ctx, [[-1, 131], [-5, 141], [-10, 149], [-8, 140], [-3, 134]], w, h); // Nova Guiné

  // Austrália + Tasmânia + Nova Zelândia
  drawPoly(
    ctx,
    [
      [-12, 131],
      [-15, 136],
      [-11, 142],
      [-19, 147],
      [-28, 153],
      [-37, 150],
      [-38, 141],
      [-34, 135],
      [-32, 126],
      [-35, 116],
      [-26, 113],
      [-20, 118],
      [-15, 125],
    ],
    w,
    h
  );
  drawPoly(ctx, [[-36, 174], [-40, 177], [-46, 168], [-44, 167], [-39, 174]], w, h); // Nova Zelândia

  // Antártida
  drawPoly(
    ctx,
    [
      [-65, -62],
      [-72, -45],
      [-70, -10],
      [-69, 30],
      [-67, 70],
      [-66, 115],
      [-70, 160],
      [-74, 180],
      [-90, 180],
      [-90, -180],
      [-74, -180],
      [-73, -120],
      [-72, -85],
    ],
    w,
    h
  );

  ctx.filter = 'none';
  return ctx.getImageData(0, 0, w, h).data;
}

// Mountain ridge height mask (Andes, Rockies, Himalayas, Alps, East African Rift)
function getMountainBoost(lat: number, lon: number): number {
  let boost = 0;
  // Cordilheira dos Andes (oeste da América do Sul)
  if (lat > -52 && lat < 10 && lon > -82 && lon < -64) {
    const ridgeLon = -70 - Math.max(0, (lat + 18) * 0.25);
    const d = Math.abs(lon - ridgeLon);
    boost = Math.max(boost, Math.exp(-(d * d) / 14) * 0.95);
  }
  // Montanhas Rochosas (oeste da América do Norte)
  if (lat > 24 && lat < 64 && lon > -132 && lon < -102) {
    const ridgeLon = -112 - (lat - 35) * 0.45;
    const d = Math.abs(lon - ridgeLon);
    boost = Math.max(boost, Math.exp(-(d * d) / 28) * 0.8);
  }
  // Himalaia & Planalto do Tibete
  if (lat > 25 && lat < 44 && lon > 68 && lon < 106) {
    const dLat = (lat - 32.5) / 5.5;
    const dLon = (lon - 87) / 14;
    boost = Math.max(boost, Math.exp(-(dLat * dLat + dLon * dLon)) * 1.15);
  }
  // Alpes europeus
  if (lat > 43 && lat < 49 && lon > 4 && lon < 17) {
    const dLat = (lat - 46.4) / 1.8;
    const dLon = (lon - 10.5) / 4.5;
    boost = Math.max(boost, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.72);
  }
  // Planalto da Etiópia / Rift Africano
  if (lat > -8 && lat < 16 && lon > 30 && lon < 44) {
    const dLat = (lat - 8) / 8;
    const dLon = (lon - 38) / 4;
    boost = Math.max(boost, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.58);
  }
  return boost;
}

// Desert aridity factor (Sahara, Arabia, Central Asia, Outback, Atacama, SW USA)
function getAridityFactor(lat: number, lon: number, noiseVal: number): number {
  let arid = 0;
  // Saara + Arábia + Irã
  if (lat > 13 && lat < 34 && lon > -17 && lon < 62) {
    const dLat = (lat - 23) / 9;
    arid = Math.max(arid, clamp01(1.15 - dLat * dLat));
  }
  // Deserto de Gobi / Ásia Central
  if (lat > 36 && lat < 48 && lon > 55 && lon < 108) {
    const dLat = (lat - 42) / 6;
    const dLon = (lon - 82) / 22;
    arid = Math.max(arid, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.82);
  }
  // Outback Australiano
  if (lat > -32 && lat < -18 && lon > 116 && lon < 143) {
    const dLat = (lat + 24.5) / 6.5;
    const dLon = (lon - 130) / 12;
    arid = Math.max(arid, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.92);
  }
  // Kalahari / Namíbia
  if (lat > -30 && lat < -17 && lon > 12 && lon < 26) {
    const dLat = (lat + 24) / 6;
    const dLon = (lon - 19) / 6;
    arid = Math.max(arid, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.72);
  }
  // Sudoeste dos EUA / Norte do México
  if (lat > 22 && lat < 38 && lon > -118 && lon < -101) {
    const dLat = (lat - 31) / 7;
    const dLon = (lon + 110) / 8;
    arid = Math.max(arid, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.68);
  }
  // Sertão Nordestino / Caatinga sutil no Brasil
  if (lat > -13 && lat < -4 && lon > -44 && lon < -36) {
    const dLat = (lat + 8.5) / 4.2;
    const dLon = (lon + 40) / 3.8;
    arid = Math.max(arid, Math.exp(-(dLat * dLat + dLon * dLon)) * 0.42);
  }
  return clamp01(arid + (noiseVal - 0.5) * 0.25);
}

// Major urban hubs for realistic golden night-side city lights
const CITY_CLUSTERS: { lat: number; lon: number; radius: number; intensity: number }[] = [
  // Brasil & América do Sul
  { lat: -23.5, lon: -46.6, radius: 3.4, intensity: 1.0 }, // São Paulo / Rio
  { lat: -22.9, lon: -43.2, radius: 2.4, intensity: 0.9 },
  { lat: -15.8, lon: -47.9, radius: 2.0, intensity: 0.65 }, // Brasília
  { lat: -12.9, lon: -38.5, radius: 2.2, intensity: 0.7 }, // Salvador / Recife
  { lat: -8.0, lon: -35.0, radius: 2.2, intensity: 0.75 },
  { lat: -3.7, lon: -38.5, radius: 1.8, intensity: 0.6 },
  { lat: -30.0, lon: -51.2, radius: 2.0, intensity: 0.7 }, // Porto Alegre
  { lat: -34.6, lon: -58.4, radius: 2.8, intensity: 0.9 }, // Buenos Aires
  { lat: -33.4, lon: -70.6, radius: 1.8, intensity: 0.7 }, // Santiago
  { lat: -12.0, lon: -77.0, radius: 1.6, intensity: 0.65 }, // Lima
  { lat: 4.7, lon: -74.0, radius: 2.0, intensity: 0.7 }, // Bogotá
  // América do Norte
  { lat: 40.7, lon: -74.0, radius: 5.2, intensity: 1.0 }, // Costa Leste EUA
  { lat: 41.9, lon: -87.6, radius: 4.5, intensity: 0.9 }, // Chicago / Grandes Lagos
  { lat: 29.8, lon: -95.4, radius: 3.5, intensity: 0.8 }, // Texas
  { lat: 34.0, lon: -118.2, radius: 3.4, intensity: 0.95 }, // Califórnia
  { lat: 19.4, lon: -99.1, radius: 3.0, intensity: 0.9 }, // Cidade do México
  { lat: 25.8, lon: -80.2, radius: 2.5, intensity: 0.8 }, // Flórida
  // Europa
  { lat: 51.5, lon: -0.1, radius: 4.2, intensity: 1.0 }, // Londres / Benelux
  { lat: 48.8, lon: 2.3, radius: 4.5, intensity: 0.95 }, // Paris
  { lat: 50.5, lon: 9.0, radius: 4.8, intensity: 0.95 }, // Alemanha
  { lat: 45.4, lon: 9.2, radius: 3.6, intensity: 0.95 }, // Itália
  { lat: 40.4, lon: -3.7, radius: 3.0, intensity: 0.85 }, // Espanha
  { lat: 55.7, lon: 37.6, radius: 3.5, intensity: 0.9 }, // Moscou
  { lat: 41.0, lon: 29.0, radius: 2.8, intensity: 0.85 }, // Istambul
  // África & Oriente Médio
  { lat: 30.0, lon: 31.2, radius: 2.6, intensity: 1.0 }, // Cairo / Delta do Nilo
  { lat: 26.0, lon: 32.5, radius: 1.8, intensity: 0.7 }, // Vale do Nilo
  { lat: 6.5, lon: 3.4, radius: 2.4, intensity: 0.75 }, // Lagos
  { lat: -26.2, lon: 28.0, radius: 2.4, intensity: 0.8 }, // Joanesburgo
  { lat: 25.2, lon: 55.3, radius: 2.6, intensity: 0.85 }, // Golfo Pérsico
  // Ásia & Oceania
  { lat: 28.6, lon: 77.2, radius: 5.5, intensity: 1.0 }, // Norte da Índia
  { lat: 19.0, lon: 72.8, radius: 3.8, intensity: 0.9 }, // Mumbai / Oeste Índia
  { lat: 13.0, lon: 80.2, radius: 3.2, intensity: 0.85 }, // Sul da Índia
  { lat: 39.9, lon: 116.4, radius: 4.8, intensity: 1.0 }, // Pequim
  { lat: 31.2, lon: 121.5, radius: 4.8, intensity: 1.0 }, // Xangai
  { lat: 23.1, lon: 113.3, radius: 3.8, intensity: 0.95 }, // Cantão / Hong Kong
  { lat: 35.7, lon: 139.7, radius: 3.6, intensity: 1.0 }, // Tóquio / Japão
  { lat: 37.5, lon: 127.0, radius: 2.5, intensity: 0.95 }, // Seul
  { lat: -6.2, lon: 106.8, radius: 2.8, intensity: 0.8 }, // Jacarta / Java
  { lat: -33.9, lon: 151.2, radius: 2.2, intensity: 0.85 }, // Sydney
  { lat: -37.8, lon: 145.0, radius: 1.8, intensity: 0.75 }, // Melbourne
];

export function createRealisticEarthTexturePack(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): RealisticEarthTexturePack {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  // Mantém ótima definição sem travar dispositivos escolares / software WebGL
  const w = isSoftwareGl ? 1024 : 1536;
  const h = isSoftwareGl ? 512 : 768;

  const maskData = buildContinentGuideCanvas(w, h);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoImg = albedoCtx.createImageData(w, h);
  const aBuf = albedoImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(w, h);
  const rBuf = roughImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(w, h);
  const bBuf = bumpImg.data;

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);

    for (let x = 0; x < w; x++) {
      const u = x / w;
      const lon = u * 360 - 180;
      const idx = (y * w + x) * 4;

      const baseMask = maskData[idx] / 255;

      // Perturbação fractal orgânica nas costas + relevo interno
      const coastNoise = fbmWrap(u, v, 24, 12, 4, 11);
      const detailNoise = fbmWrap(u, v, 64, 32, 3, 73);
      const landSignal = baseMask + (coastNoise - 0.5) * 0.42 + (detailNoise - 0.5) * 0.14;

      // Gelo marinho ártico perto do Polo Norte
      const arcticIce = lat > 76.5 + (coastNoise - 0.5) * 5.5;
      const isLand = landSignal > 0.48;

      let r = 0;
      let g = 0;
      let b = 0;
      let roughnessByte = 220;
      let bumpByte = 0;

      if (arcticIce && !isLand) {
        // Calota de gelo marinho no Ártico
        const iceShade = 0.88 + detailNoise * 0.12;
        r = 224 * iceShade;
        g = 236 * iceShade;
        b = 247 * iceShade;
        roughnessByte = 148;
        bumpByte = 38;
      } else if (!isLand) {
        // OCEANO COM BATIMETRIA REALISTA (plataforma continental turquesa -> abismo azul escuro)
        const shelf = clamp01((landSignal - 0.24) / 0.24);
        const oceanWave = fbmWrap(u, v, 16, 8, 3, 203);
        const deepFactor = clamp01(1 - shelf * 1.15);

        // Cor base do oceano profundo (azul satélite realista NASA Blue Marble)
        const deepR = 7 + oceanWave * 7;
        const deepG = 31 + oceanWave * 16;
        const deepB = 68 + oceanWave * 24;

        // Plataforma costeira mais clara
        const shallowR = 14 + detailNoise * 12;
        const shallowG = 98 + detailNoise * 26;
        const shallowB = 138 + detailNoise * 22;

        const mixShelf = smoothstep(shelf) * 0.82;
        r = lerp(deepR, shallowR, mixShelf);
        g = lerp(deepG, shallowG, mixShelf);
        b = lerp(deepB, shallowB, mixShelf);

        // Leve brilho azul frio nas latitudes polares
        if (absLat > 60) {
          const polarTint = clamp01((absLat - 60) / 25) * 0.25;
          r = lerp(r, 22, polarTint);
          g = lerp(g, 58, polarTint);
          b = lerp(b, 92, polarTint);
        }

        // Oceano com rugosidade baixa -> reflexo especular realista do Sol!
        roughnessByte = Math.round(58 + deepFactor * 16 + detailNoise * 14);
        bumpByte = Math.round(4 + oceanWave * 6);
      } else {
        // TERRA FIRME: Biomas realistas + montanhas + neve
        const mountain = getMountainBoost(lat, lon);
        const elevation = clamp01(
          (landSignal - 0.48) * 0.8 + detailNoise * 0.35 + mountain * 0.85
        );
        const aridity = getAridityFactor(lat, lon, coastNoise);

        // 1. Floresta tropical / vegetação equatorial (verde profundo)
        let lr = 24 + detailNoise * 18;
        let lg = 76 + detailNoise * 26;
        let lb = 33 + detailNoise * 12;

        // 2. Planícies temperadas e savanas (verde-oliva / pastagem)
        const tempMix = smoothstep(clamp01((absLat - 16) / 28));
        lr = lerp(lr, 58 + detailNoise * 28, tempMix);
        lg = lerp(lg, 96 + detailNoise * 26, tempMix);
        lb = lerp(lb, 44 + detailNoise * 16, tempMix);

        // 3. Floresta boreal / tundra em altas latitudes norte
        if (lat > 52) {
          const boreal = smoothstep(clamp01((lat - 52) / 18));
          lr = lerp(lr, 46 + detailNoise * 24, boreal);
          lg = lerp(lg, 68 + detailNoise * 22, boreal);
          lb = lerp(lb, 48 + detailNoise * 18, boreal);
        }

        // 4. Desertos e áreas áridas (areia dourada, ocre e terracota)
        const desertMix = smoothstep(clamp01((aridity - 0.25) / 0.55));
        const desR = 196 + detailNoise * 28;
        const desG = 162 + detailNoise * 24;
        const desB = 112 + detailNoise * 18;
        lr = lerp(lr, desR, desertMix);
        lg = lerp(lg, desG, desertMix);
        lb = lerp(lb, desB, desertMix);

        // 5. Cadeias montanhosas rochosas
        const rockMix = smoothstep(clamp01((elevation - 0.56) / 0.28));
        lr = lerp(lr, 118 + detailNoise * 26, rockMix);
        lg = lerp(lg, 110 + detailNoise * 24, rockMix);
        lb = lerp(lb, 100 + detailNoise * 22, rockMix);

        // 6. Picos nevados, Groenlândia e Antártida
        const snowLine =
          lat < -63 ||
          (lat > 62 && lon > -58 && lon < -16) ||
          elevation > 0.84 - absLat * 0.0025;
        if (snowLine) {
          const snowAmount =
            lat < -64
              ? 0.96
              : lat > 63 && lon > -56 && lon < -18
                ? 0.92
                : smoothstep(clamp01((elevation - (0.82 - absLat * 0.0025)) / 0.14));
          lr = lerp(lr, 236 + detailNoise * 14, snowAmount);
          lg = lerp(lg, 241 + detailNoise * 12, snowAmount);
          lb = lerp(lb, 248 + detailNoise * 7, snowAmount);
          roughnessByte = Math.round(lerp(228, 152, snowAmount));
        } else {
          roughnessByte = Math.round(212 + desertMix * 28 + rockMix * 12);
        }

        r = lr;
        g = lg;
        b = lb;
        bumpByte = Math.round(clamp01(0.18 + elevation * 0.82) * 255);
      }

      aBuf[idx] = Math.min(255, Math.max(0, Math.round(r)));
      aBuf[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      aBuf[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      aBuf[idx + 3] = 255;

      rBuf[idx] = roughnessByte;
      rBuf[idx + 1] = roughnessByte;
      rBuf[idx + 2] = roughnessByte;
      rBuf[idx + 3] = 255;

      bBuf[idx] = bumpByte;
      bBuf[idx + 1] = bumpByte;
      bBuf[idx + 2] = bumpByte;
      bBuf[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAniso;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAniso;

  // ===== CAMADA SEPARADA DE NUVENS ATMOSFÉRICAS REALISTAS =====
  const cw = isSoftwareGl ? 768 : 1024;
  const ch = isSoftwareGl ? 384 : 512;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = cw;
  cloudCanvas.height = ch;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(cw, ch);
  const cBuf = cloudImg.data;

  for (let y = 0; y < ch; y++) {
    const v = y / (ch - 1);
    const lat = 90 - v * 180;
    const absLat = Math.abs(lat);
    // Faixas climáticas reais: convergência equatorial (ITCZ) e frentes frias em latitudes médias
    const latBand =
      0.55 +
      0.24 * Math.exp(-((absLat - 4) * (absLat - 4)) / 120) +
      0.22 * Math.exp(-((absLat - 48) * (absLat - 48)) / 240) -
      0.18 * Math.exp(-((absLat - 24) * (absLat - 24)) / 110);

    for (let x = 0; x < cw; x++) {
      const u = x / cw;
      // Domain warping sutil cria espirais de ventos alísios e ciclones
      const warpX = fbmWrap(u, v, 8, 4, 3, 401) - 0.5;
      const warpY = fbmWrap(u, v, 8, 4, 3, 509) - 0.5;
      const n = fbmWrap(u + warpX * 0.08, clamp01(v + warpY * 0.08), 16, 8, 5, 613);
      const density = clamp01((n * latBand - 0.34) * 2.75);
      const alpha = Math.round(smoothstep(density) * 228);

      const idx = (y * cw + x) * 4;
      cBuf[idx] = 250;
      cBuf[idx + 1] = 252;
      cBuf[idx + 2] = 255;
      cBuf[idx + 3] = alpha;
    }
  }
  cloudCtx.putImageData(cloudImg, 0, 0);
  const cloudsMap = new THREE.CanvasTexture(cloudCanvas);
  cloudsMap.colorSpace = THREE.SRGBColorSpace;
  cloudsMap.wrapS = THREE.RepeatWrapping;
  cloudsMap.anisotropy = maxAniso;

  // ===== LUZES URBANAS NOTURNAS (CIDADES BRILHANDO NO LADO DA NOITE) =====
  const lw = 1024;
  const lh = 512;
  const lightsCanvas = document.createElement('canvas');
  lightsCanvas.width = lw;
  lightsCanvas.height = lh;
  const lightsCtx = lightsCanvas.getContext('2d')!;
  lightsCtx.fillStyle = '#000000';
  lightsCtx.fillRect(0, 0, lw, lh);

  CITY_CLUSTERS.forEach((city, cIdx) => {
    const cx = lonToX(city.lon, lw);
    const cy = latToY(city.lat, lh);
    const rPx = (city.radius / 360) * lw;

    // Halo urbano quente difuso
    const grad = lightsCtx.createRadialGradient(cx, cy, 0, cx, cy, rPx * 1.35);
    grad.addColorStop(0, `rgba(255, 224, 148, ${0.85 * city.intensity})`);
    grad.addColorStop(0.45, `rgba(251, 176, 64, ${0.42 * city.intensity})`);
    grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    lightsCtx.fillStyle = grad;
    lightsCtx.beginPath();
    lightsCtx.arc(cx, cy, rPx * 1.35, 0, Math.PI * 2);
    lightsCtx.fill();

    // Pontos luminosos cintilantes individuais ao redor das regiões metropolitanas
    const dotCount = Math.round(14 + city.radius * 7);
    for (let d = 0; d < dotCount; d++) {
      const ang = hash2D(cIdx, d, 901) * Math.PI * 2;
      const dist = Math.pow(hash2D(d, cIdx, 919), 0.72) * rPx * 1.15;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist * 0.85;
      const dotSize = 0.6 + hash2D(cIdx + d, d, 937) * 1.35;
      lightsCtx.fillStyle =
        d % 3 === 0
          ? `rgba(255, 244, 210, ${0.9 * city.intensity})`
          : `rgba(253, 186, 116, ${0.72 * city.intensity})`;
      lightsCtx.beginPath();
      lightsCtx.arc(px, py, dotSize, 0, Math.PI * 2);
      lightsCtx.fill();
    }
  });

  const cityLightsMap = new THREE.CanvasTexture(lightsCanvas);
  cityLightsMap.colorSpace = THREE.SRGBColorSpace;
  cityLightsMap.anisotropy = maxAniso;

  // ===== OVERLAY PEDAGÓGICO OPCIONAL: LINHA DO EQUADOR, TRÓPICOS E MERIDIANOS =====
  const gw = 1024;
  const gh = 512;
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = gw;
  gridCanvas.height = gh;
  const gridCtx = gridCanvas.getContext('2d')!;
  gridCtx.clearRect(0, 0, gw, gh);

  // Meridianos e paralelos sutis
  gridCtx.strokeStyle = 'rgba(226, 232, 240, 0.24)';
  gridCtx.lineWidth = 1;
  for (let lon = -150; lon <= 180; lon += 30) {
    const gx = lonToX(lon, gw);
    gridCtx.beginPath();
    gridCtx.moveTo(gx, 0);
    gridCtx.lineTo(gx, gh);
    gridCtx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const gy = latToY(lat, gh);
    gridCtx.beginPath();
    gridCtx.moveTo(0, gy);
    gridCtx.lineTo(gw, gy);
    gridCtx.stroke();
  }

  // Linha do Equador dourada tracejada
  gridCtx.save();
  gridCtx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
  gridCtx.lineWidth = 2.4;
  gridCtx.setLineDash([12, 8]);
  gridCtx.beginPath();
  gridCtx.moveTo(0, gh / 2);
  gridCtx.lineTo(gw, gh / 2);
  gridCtx.stroke();
  gridCtx.restore();

  // Trópicos de Câncer e Capricórnio
  gridCtx.save();
  gridCtx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
  gridCtx.lineWidth = 1.5;
  gridCtx.setLineDash([6, 8]);
  [23.5, -23.5].forEach((tLat) => {
    const ty = latToY(tLat, gh);
    gridCtx.beginPath();
    gridCtx.moveTo(0, ty);
    gridCtx.lineTo(gw, ty);
    gridCtx.stroke();
  });
  gridCtx.restore();

  const gridOverlayMap = new THREE.CanvasTexture(gridCanvas);
  gridOverlayMap.colorSpace = THREE.SRGBColorSpace;
  gridOverlayMap.anisotropy = maxAniso;

  // ===== TEXTURA DE MADEIRA NOGUEIRA POLIDA PARA O PEDESTAL =====
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256;
  woodCanvas.height = 256;
  const woodCtx = woodCanvas.getContext('2d')!;
  const woodGrad = woodCtx.createLinearGradient(0, 0, 256, 0);
  woodGrad.addColorStop(0, '#5a2e1a');
  woodGrad.addColorStop(0.5, '#743e25');
  woodGrad.addColorStop(1, '#5a2e1a');
  woodCtx.fillStyle = woodGrad;
  woodCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    woodCtx.strokeStyle = i % 2 === 0 ? 'rgba(38, 16, 7, 0.25)' : 'rgba(148, 92, 54, 0.16)';
    woodCtx.lineWidth = 1 + (i % 3);
    woodCtx.beginPath();
    const yBase = (i * 256) / 90;
    woodCtx.moveTo(0, yBase);
    woodCtx.bezierCurveTo(85, yBase + Math.sin(i) * 5, 170, yBase - Math.cos(i) * 5, 256, yBase);
    woodCtx.stroke();
  }
  const woodGrainMap = new THREE.CanvasTexture(woodCanvas);
  woodGrainMap.colorSpace = THREE.SRGBColorSpace;
  woodGrainMap.wrapS = THREE.RepeatWrapping;
  woodGrainMap.wrapT = THREE.RepeatWrapping;
  woodGrainMap.anisotropy = maxAniso;

  return {
    albedoMap,
    roughnessMap,
    bumpMap,
    cloudsMap,
    cityLightsMap,
    gridOverlayMap,
    woodGrainMap,
  };
}
