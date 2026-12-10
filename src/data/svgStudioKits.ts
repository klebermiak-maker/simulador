import { normalizeText } from './safeFilter';

export type StudioThemeId =
  | 'sistema-solar'
  | 'ciclo-agua'
  | 'fabrica-robos'
  | 'ecossistema-natureza';

export type StudioShapeKind =
  // Tema 1: Sistema Solar
  | 'solar-space'
  | 'solar-orbits'
  | 'solar-sun'
  | 'solar-mercury'
  | 'solar-venus'
  | 'solar-earth'
  | 'solar-mars'
  | 'solar-jupiter'
  | 'solar-saturn'
  | 'solar-rocket'
  // Tema 2: Ciclo da Água
  | 'water-sky'
  | 'water-mountains'
  | 'water-river'
  | 'water-evaporation'
  | 'water-sun'
  | 'water-white-clouds'
  | 'water-rain-cloud'
  | 'water-rain-drops'
  // Tema 3: Fábrica de Robôs
  | 'robot-bg'
  | 'robot-gears'
  | 'robot-legs'
  | 'robot-body'
  | 'robot-head'
  | 'robot-arms'
  | 'robot-antennas'
  // Tema 4: Ecossistema e Natureza
  | 'eco-sky'
  | 'eco-rainbow'
  | 'eco-sun'
  | 'eco-lake'
  | 'eco-trees'
  | 'eco-flowers'
  | 'eco-butterfly'
  | 'eco-bird';

export interface StudioLayer {
  id: string;
  name: string;
  roleTag?: string; // 'sol', 'nuvens', 'rio', 'corpo', 'cabeca', 'bracos'
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  rotation: number;
  visible: boolean;
  locked: boolean;
  isBackground?: boolean;
  shapeKind: StudioShapeKind;
  /** Variante visual (ex.: 3 tipos de cabeça, 3 tipos de tronco, rodas/pernas) */
  variant?: number;
  variantLabels?: string[];
  guideX?: number;
  guideY?: number;
  labelText?: string;
}

export interface StudioThemeLibrary {
  id: StudioThemeId;
  title: string;
  subtitle: string;
  themeTag: string;
  keywords: string[];
  speechHint: string;
  layers: StudioLayer[];
}

// Paleta de 12 cores vibrantes para crianças recolorirem camadas em tempo real
export const STUDIO_COLOR_PALETTE: { name: string; hex: string }[] = [
  { name: 'Amarelo Sol', hex: '#facc15' },
  { name: 'Laranja Vivo', hex: '#f97316' },
  { name: 'Vermelho Maçã', hex: '#ef4444' },
  { name: 'Rosa Alegre', hex: '#ec4899' },
  { name: 'Roxo Galáxia', hex: '#8b5cf6' },
  { name: 'Azul Céu', hex: '#38bdf8' },
  { name: 'Azul Oceano', hex: '#2563eb' },
  { name: 'Turquesa', hex: '#14b8a6' },
  { name: 'Verde Floresta', hex: '#22c55e' },
  { name: 'Verde Folha', hex: '#15803d' },
  { name: 'Marrom Terra', hex: '#92400e' },
  { name: 'Branco Nuvem', hex: '#f8fafc' },
];

export const SAFE_SVG_SUGGESTIONS: string[] = [
  'Ciclo da Água com nuvens e evaporação',
  'Sistema Solar com planetas e foguete',
  'Fábrica de Robôs com engrenagens',
  'Ecossistema com borboleta, pássaro e arco-íris',
];

export const STUDIO_THEME_LIBRARIES: StudioThemeLibrary[] = [
  // ============================================================================
  // TEMA 1: SISTEMA SOLAR
  // ============================================================================
  {
    id: 'sistema-solar',
    title: 'Sistema Solar',
    subtitle: 'Sol, 6 planetas, Saturno com anéis, foguete e estrelas',
    themeTag: 'Astronomia',
    keywords: [
      'sistema solar',
      'solar',
      'planeta',
      'planetas',
      'mercurio',
      'venus',
      'terra',
      'marte',
      'jupiter',
      'saturno',
      'foguete',
      'estrelas',
      'espaco',
      'universo',
    ],
    speechHint:
      'Tema Sistema Solar carregado! Arraste Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno e o foguete pelas órbitas e mude as cores das camadas.',
    layers: [
      {
        id: 'solar-espaco',
        name: 'Camada 1: Espaço e Estrelas',
        roleTag: 'fundo',
        color: '#0f172a',
        x: 320,
        y: 210,
        width: 640,
        height: 420,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: true,
        isBackground: true,
        shapeKind: 'solar-space',
      },
      {
        id: 'solar-orbitas',
        name: 'Camada 2: Órbitas',
        color: '#64748b',
        x: 320,
        y: 210,
        width: 580,
        height: 360,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-orbits',
        guideX: 320,
        guideY: 210,
      },
      {
        id: 'solar-sol',
        name: 'Camada 3: Sol',
        roleTag: 'sol',
        color: '#facc15',
        x: 78,
        y: 210,
        width: 112,
        height: 112,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-sun',
        guideX: 78,
        guideY: 210,
      },
      {
        id: 'solar-mercurio',
        name: 'Camada 4: Mercúrio',
        color: '#94a3b8',
        x: 162,
        y: 168,
        width: 34,
        height: 34,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-mercury',
        guideX: 162,
        guideY: 168,
      },
      {
        id: 'solar-venus',
        name: 'Camada 5: Vênus',
        color: '#fbbf24',
        x: 205,
        y: 262,
        width: 44,
        height: 44,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-venus',
        guideX: 205,
        guideY: 262,
      },
      {
        id: 'solar-terra',
        name: 'Camada 6: Terra',
        color: '#2563eb',
        x: 274,
        y: 146,
        width: 58,
        height: 58,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-earth',
        guideX: 274,
        guideY: 146,
        labelText: 'TERRA',
      },
      {
        id: 'solar-marte',
        name: 'Camada 7: Marte',
        color: '#ef4444',
        x: 340,
        y: 292,
        width: 48,
        height: 48,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-mars',
        guideX: 340,
        guideY: 292,
      },
      {
        id: 'solar-jupiter',
        name: 'Camada 8: Júpiter',
        color: '#f97316',
        x: 425,
        y: 175,
        width: 82,
        height: 82,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'solar-jupiter',
        guideX: 425,
        guideY: 175,
      },
      {
        id: 'solar-saturno',
        name: 'Camada 9: Saturno',
        color: '#eab308',
        x: 540,
        y: 270,
        width: 132,
        height: 76,
        scale: 1,
        rotation: -12,
        visible: true,
        locked: false,
        shapeKind: 'solar-saturn',
        guideX: 540,
        guideY: 270,
      },
      {
        id: 'solar-foguete',
        name: 'Camada 10: Foguete',
        color: '#ef4444',
        x: 525,
        y: 88,
        width: 86,
        height: 86,
        scale: 1,
        rotation: 32,
        visible: true,
        locked: false,
        shapeKind: 'solar-rocket',
        guideX: 525,
        guideY: 88,
      },
    ],
  },

  // ============================================================================
  // TEMA 2: CICLO DA ÁGUA
  // ============================================================================
  {
    id: 'ciclo-agua',
    title: 'Ciclo da Água',
    subtitle: 'Montanhas, rio/mar, sol, nuvens, chuva e evaporação',
    themeTag: 'Ciências',
    keywords: [
      'ciclo da agua',
      'agua',
      'chuva',
      'nuvem',
      'nuvens',
      'evaporacao',
      'rio',
      'mar',
      'montanha',
      'montanhas',
      'gotas',
    ],
    speechHint:
      'Tema Ciclo da Água carregado! Arraste as nuvens para o alto, acima do rio, e pinte o Sol de amarelo na paleta de cores.',
    layers: [
      {
        id: 'agua-ceu',
        name: 'Camada 1: Céu / Fundo',
        roleTag: 'fundo',
        color: '#bae6fd',
        x: 320,
        y: 210,
        width: 640,
        height: 420,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: true,
        isBackground: true,
        shapeKind: 'water-sky',
      },
      {
        id: 'agua-montanhas',
        name: 'Camada 2: Montanhas',
        color: '#22c55e',
        x: 185,
        y: 266,
        width: 280,
        height: 165,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-mountains',
        guideX: 185,
        guideY: 266,
      },
      {
        id: 'agua-rio',
        name: 'Camada 3: Rio e Mar',
        roleTag: 'rio',
        color: '#2563eb',
        x: 320,
        y: 358,
        width: 620,
        height: 108,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-river',
        guideX: 320,
        guideY: 358,
        labelText: 'RIO / MAR',
      },
      {
        id: 'agua-evaporacao',
        name: 'Camada 4: Setas de Evaporação',
        color: '#0284c7',
        x: 475,
        y: 245,
        width: 110,
        height: 110,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-evaporation',
        guideX: 475,
        guideY: 245,
      },
      {
        id: 'agua-sol',
        name: 'Camada 5: Sol',
        roleTag: 'sol',
        // Começa em laranja para o aluno pintar o Sol de amarelo na missão de Ciências!
        color: '#f97316',
        x: 535,
        y: 84,
        width: 106,
        height: 106,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-sun',
        guideX: 535,
        guideY: 84,
      },
      {
        id: 'agua-nuvens-brancas',
        name: 'Camada 6: Nuvens Brancas',
        roleTag: 'nuvens',
        color: '#f8fafc',
        // Começa um pouco mais baixa para o aluno arrastar para o alto acima do rio
        x: 335,
        y: 246,
        width: 190,
        height: 86,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-white-clouds',
        guideX: 355,
        guideY: 92,
        labelText: 'NUVENS',
      },
      {
        id: 'agua-nuvem-chuva',
        name: 'Camada 7: Nuvem de Chuva',
        color: '#64748b',
        x: 155,
        y: 96,
        width: 170,
        height: 82,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-rain-cloud',
        guideX: 155,
        guideY: 96,
      },
      {
        id: 'agua-gotas',
        name: 'Camada 8: Gotas de Chuva',
        color: '#38bdf8',
        x: 155,
        y: 178,
        width: 135,
        height: 76,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'water-rain-drops',
        guideX: 155,
        guideY: 178,
      },
    ],
  },

  // ============================================================================
  // TEMA 3: FÁBRICA DE ROBÔS (3 tipos de cabeça, 3 tipos de tronco, braços, rodas/pernas, antenas, engrenagens)
  // ============================================================================
  {
    id: 'fabrica-robos',
    title: 'Fábrica de Robôs',
    subtitle: '3 cabeças, 3 troncos, braços articulados, rodas/pernas, antenas e engrenagens',
    themeTag: 'Pensamento Computacional',
    keywords: [
      'fabrica de robos',
      'robo',
      'robos',
      'robo explorador',
      'engrenagem',
      'engrenagens',
      'antena',
      'antenas',
      'cabeca',
      'tronco',
      'bracos',
      'rodas',
    ],
    speechHint:
      'Tema Fábrica de Robôs carregado! Troque o estilo da cabeça e do tronco, e organize as camadas na ordem: Corpo, Cabeça e Braços na frente.',
    layers: [
      {
        id: 'robo-fundo',
        name: 'Camada 1: Oficina / Fundo',
        roleTag: 'fundo',
        color: '#e0f2fe',
        x: 320,
        y: 210,
        width: 640,
        height: 420,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: true,
        isBackground: true,
        shapeKind: 'robot-bg',
      },
      {
        id: 'robo-engrenagens',
        name: 'Camada 2: Engrenagens',
        color: '#94a3b8',
        x: 120,
        y: 120,
        width: 110,
        height: 110,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'robot-gears',
        guideX: 120,
        guideY: 120,
      },
      {
        id: 'robo-pernas',
        name: 'Camada 3: Rodas / Pernas',
        color: '#475569',
        x: 320,
        y: 342,
        width: 150,
        height: 98,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'robot-legs',
        variant: 0,
        variantLabels: ['Pernas Mecânicas', 'Rodas Turbo'],
        guideX: 320,
        guideY: 342,
      },
      {
        id: 'robo-antenas',
        name: 'Camada 4: Antenas',
        color: '#facc15',
        x: 320,
        y: 52,
        width: 110,
        height: 56,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'robot-antennas',
        variant: 0,
        variantLabels: ['Antena Dupla', 'Radar Parabólico'],
        guideX: 320,
        guideY: 52,
      },
      // Ordem propositalmente embaralhada (Braços -> Cabeça -> Corpo) para a missão de camadas!
      {
        id: 'robo-bracos',
        name: 'Camada 5: Braços Articulados',
        roleTag: 'bracos',
        color: '#f97316',
        x: 320,
        y: 235,
        width: 288,
        height: 92,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'robot-arms',
        guideX: 320,
        guideY: 235,
      },
      {
        id: 'robo-cabeca',
        name: 'Camada 6: Cabeça (3 modelos)',
        roleTag: 'cabeca',
        color: '#38bdf8',
        x: 320,
        y: 120,
        width: 145,
        height: 98,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'robot-head',
        variant: 0,
        variantLabels: ['Retangular Clássica', 'Cúpula Espacial', 'Visor Futurista'],
        guideX: 320,
        guideY: 120,
        labelText: 'ROBÔ',
      },
      {
        id: 'robo-corpo',
        name: 'Camada 7: Corpo / Tronco (3 modelos)',
        roleTag: 'corpo',
        color: '#2563eb',
        x: 320,
        y: 238,
        width: 164,
        height: 138,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'robot-body',
        variant: 0,
        variantLabels: ['Quadrado Clássico', 'Escudo Redondo', 'Hexágono Espacial'],
        guideX: 320,
        guideY: 238,
      },
    ],
  },

  // ============================================================================
  // TEMA 4: ECOSSISTEMA E NATUREZA
  // ============================================================================
  {
    id: 'ecossistema-natureza',
    title: 'Ecossistema e Natureza',
    subtitle: 'Árvores, flores, borboleta, pássaro, sol, arco-íris e lago',
    themeTag: 'Meio Ambiente',
    keywords: [
      'ecossistema',
      'natureza',
      'floresta',
      'arvore',
      'arvores',
      'flor',
      'flores',
      'borboleta',
      'passaro',
      'arco iris',
      'arco-iris',
      'lago',
      'planta',
      'jardim',
    ],
    speechHint:
      'Tema Ecossistema e Natureza carregado! Mova a borboleta, o pássaro, as flores e o arco-íris para criar sua paisagem brasileira.',
    layers: [
      {
        id: 'eco-ceu',
        name: 'Camada 1: Céu e Campo',
        roleTag: 'fundo',
        color: '#e0f2fe',
        x: 320,
        y: 210,
        width: 640,
        height: 420,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: true,
        isBackground: true,
        shapeKind: 'eco-sky',
      },
      {
        id: 'eco-arcoiris',
        name: 'Camada 2: Arco-Íris',
        color: '#ec4899',
        x: 320,
        y: 195,
        width: 390,
        height: 190,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'eco-rainbow',
        guideX: 320,
        guideY: 195,
      },
      {
        id: 'eco-sol',
        name: 'Camada 3: Sol',
        roleTag: 'sol',
        color: '#facc15',
        x: 545,
        y: 78,
        width: 96,
        height: 96,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'eco-sun',
        guideX: 545,
        guideY: 78,
      },
      {
        id: 'eco-lago',
        name: 'Camada 4: Lago',
        roleTag: 'rio',
        color: '#38bdf8',
        x: 420,
        y: 356,
        width: 280,
        height: 84,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'eco-lake',
        guideX: 420,
        guideY: 356,
        labelText: 'LAGO',
      },
      {
        id: 'eco-arvores',
        name: 'Camada 5: Árvores',
        color: '#15803d',
        x: 135,
        y: 245,
        width: 210,
        height: 185,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'eco-trees',
        guideX: 135,
        guideY: 245,
      },
      {
        id: 'eco-flores',
        name: 'Camada 6: Flores',
        color: '#ec4899',
        x: 205,
        y: 356,
        width: 155,
        height: 76,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'eco-flowers',
        guideX: 205,
        guideY: 356,
      },
      {
        id: 'eco-borboleta',
        name: 'Camada 7: Borboleta',
        color: '#8b5cf6',
        x: 290,
        y: 230,
        width: 82,
        height: 70,
        scale: 1,
        rotation: -12,
        visible: true,
        locked: false,
        shapeKind: 'eco-butterfly',
        guideX: 290,
        guideY: 230,
      },
      {
        id: 'eco-passaro',
        name: 'Camada 8: Pássaro',
        color: '#f97316',
        x: 430,
        y: 135,
        width: 88,
        height: 62,
        scale: 1,
        rotation: 0,
        visible: true,
        locked: false,
        shapeKind: 'eco-bird',
        guideX: 430,
        guideY: 135,
      },
    ],
  },
];

export function cloneThemeLayers(themeId: StudioThemeId): StudioLayer[] {
  const theme =
    STUDIO_THEME_LIBRARIES.find((t) => t.id === themeId) || STUDIO_THEME_LIBRARIES[0];
  return theme.layers.map((layer) => ({
    ...layer,
    variantLabels: layer.variantLabels ? [...layer.variantLabels] : undefined,
  }));
}

/**
 * Motor vetorial local (100% gratuito e offline):
 * Interpreta palavras-chave digitadas pelo aluno para escolher o tema
 * mais adequado e ainda combina elementos extras mencionados de outros temas.
 */
export function generateLocalSceneFromPrompt(rawPrompt: string): {
  themeId: StudioThemeId;
  themeTitle: string;
  layers: StudioLayer[];
  summary: string;
} {
  const norm = normalizeText(rawPrompt);

  let bestTheme = STUDIO_THEME_LIBRARIES[0];
  let bestScore = -1;

  for (const theme of STUDIO_THEME_LIBRARIES) {
    let score = 0;
    for (const kw of theme.keywords) {
      if (norm.includes(normalizeText(kw))) {
        score += kw.includes(' ') ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTheme = theme;
    }
  }

  // Se nenhuma palavra-chave específica casou, escolhe Ecossistema por padrão
  if (bestScore <= 0) {
    bestTheme = STUDIO_THEME_LIBRARIES[3];
  }

  const baseLayers = cloneThemeLayers(bestTheme.id);
  const existingKinds = new Set(baseLayers.map((l) => l.shapeKind));
  const addedExtras: string[] = [];

  // Permite combinar camadas extras de outros temas se o aluno pedir (ex.: "floresta com foguete")
  const extraMatchers: { keywords: string[]; fromTheme: StudioThemeId; kind: StudioShapeKind; label: string }[] = [
    { keywords: ['foguete'], fromTheme: 'sistema-solar', kind: 'solar-rocket', label: 'Foguete' },
    { keywords: ['saturno'], fromTheme: 'sistema-solar', kind: 'solar-saturn', label: 'Saturno' },
    { keywords: ['arco iris', 'arco-iris'], fromTheme: 'ecossistema-natureza', kind: 'eco-rainbow', label: 'Arco-Íris' },
    { keywords: ['borboleta'], fromTheme: 'ecossistema-natureza', kind: 'eco-butterfly', label: 'Borboleta' },
    { keywords: ['passaro'], fromTheme: 'ecossistema-natureza', kind: 'eco-bird', label: 'Pássaro' },
    { keywords: ['engrenagem', 'engrenagens'], fromTheme: 'fabrica-robos', kind: 'robot-gears', label: 'Engrenagens' },
    { keywords: ['chuva', 'gotas'], fromTheme: 'ciclo-agua', kind: 'water-rain-drops', label: 'Gotas de Chuva' },
  ];

  for (const matcher of extraMatchers) {
    if (existingKinds.has(matcher.kind)) continue;
    if (matcher.keywords.some((kw) => norm.includes(kw))) {
      const donor = STUDIO_THEME_LIBRARIES.find((t) => t.id === matcher.fromTheme);
      const foundLayer = donor?.layers.find((l) => l.shapeKind === matcher.kind);
      if (foundLayer) {
        baseLayers.push({
          ...foundLayer,
          id: `extra-${foundLayer.id}-${Date.now()}`,
          name: `Camada Extra: ${matcher.label}`,
        });
        existingKinds.add(matcher.kind);
        addedExtras.push(matcher.label);
      }
    }
  }

  const summary =
    addedExtras.length > 0
      ? `Cena "${bestTheme.title}" montada com ${baseLayers.length} camadas editáveis (+ ${addedExtras.join(', ')})!`
      : `Cena "${bestTheme.title}" montada com ${baseLayers.length} camadas editáveis!`;

  return {
    themeId: bestTheme.id,
    themeTitle: bestTheme.title,
    layers: baseLayers,
    summary,
  };
}
