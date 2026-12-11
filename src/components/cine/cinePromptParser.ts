import { normalizeText } from '../../data/safeFilter';

export type CineCharacterId =
  | 'astronauta'
  | 'foguete'
  | 'borboleta'
  | 'robo'
  | 'peixe'
  | 'carro'
  | 'gota';

export type CineActionId = 'voar' | 'pular' | 'girar' | 'nadar' | 'luzes';

export type CineScenarioId = 'espaco' | 'floresta' | 'mar' | 'cidade' | 'laboratorio';

export type CineStyleId = 'desenho' | 'aquarela' | 'neon';

export interface ParsedCineScene {
  character: CineCharacterId;
  secondaryCharacter: CineCharacterId | null;
  action: CineActionId;
  scenario: CineScenarioId;
  style: CineStyleId;
  characterLabel: string;
  secondaryCharacterLabel: string | null;
  actionLabel: string;
  scenarioLabel: string;
  originalPrompt: string;
  matchedCharacter: CineCharacterId | null;
  matchedAction: CineActionId | null;
  matchedScenario: CineScenarioId | null;
  recognized: {
    character: boolean;
    action: boolean;
    scenario: boolean;
    style: boolean;
  };
}

export const CHARACTER_META: Record<CineCharacterId, { label: string; emoji: string }> = {
  astronauta: { label: 'Astronauta', emoji: '👩‍🚀' },
  foguete: { label: 'Foguete', emoji: '🚀' },
  borboleta: { label: 'Borboleta', emoji: '🦋' },
  robo: { label: 'Robô', emoji: '🤖' },
  peixe: { label: 'Peixe', emoji: '🐠' },
  carro: { label: 'Carro', emoji: '🚗' },
  gota: { label: "Gota d'Água", emoji: '💧' },
};

export const ACTION_META: Record<CineActionId, { label: string; emoji: string }> = {
  voar: { label: 'Voar / Flutuar', emoji: '✨' },
  pular: { label: 'Pular', emoji: '🦘' },
  girar: { label: 'Girar', emoji: '🌀' },
  nadar: { label: 'Nadar', emoji: '🌊' },
  luzes: { label: 'Acender Luzes', emoji: '💡' },
};

export const SCENARIO_META: Record<CineScenarioId, { label: string; emoji: string }> = {
  espaco: { label: 'Espaço Sideral', emoji: '🌌' },
  floresta: { label: 'Floresta', emoji: '🌳' },
  mar: { label: 'Fundo do Mar', emoji: '🐠' },
  cidade: { label: 'Cidade', emoji: '🏙️' },
  laboratorio: { label: 'Laboratório', emoji: '🧪' },
};

const CHARACTER_KEYWORDS: { id: CineCharacterId; words: string[] }[] = [
  { id: 'astronauta', words: ['astronauta', 'cosmonauta', 'explorador espacial', 'espacial'] },
  { id: 'foguete', words: ['foguete', 'nave', 'espaconave', 'onibus espacial'] },
  { id: 'borboleta', words: ['borboleta', 'passaro', 'arara', 'abelha', 'inseto'] },
  { id: 'robo', words: ['robo', 'android', 'maquina', 'bot'] },
  { id: 'peixe', words: ['peixe', 'baleia', 'golfinho', 'tartaruga', 'polvo', 'tubarao'] },
  { id: 'carro', words: ['carro', 'onibus', 'caminhao', 'trem', 'veiculo', 'bicicleta'] },
  { id: 'gota', words: ['gota', 'chuva', 'agua', 'nuvem'] },
];

const ACTION_KEYWORDS: { id: CineActionId; words: string[] }[] = [
  {
    id: 'luzes',
    words: ['acender', 'acendendo', 'luz', 'luzes', 'brilhar', 'brilhando', 'iluminar', 'iluminando', 'piscar', 'piscando', 'farol', 'lanterna'],
  },
  {
    id: 'nadar',
    words: ['nadar', 'nadando', 'mergulhar', 'mergulhando', 'submarino', 'ondas', 'bolhas'],
  },
  {
    id: 'girar',
    words: ['girar', 'girando', 'rodar', 'rodando', 'rodopiar', 'orbitar', 'orbitando', 'dancar', 'dancando'],
  },
  {
    id: 'pular',
    words: ['pular', 'pulando', 'saltar', 'saltando', 'quicar', 'quicando', 'saltitar', 'alegria'],
  },
  {
    id: 'voar',
    words: ['voar', 'voando', 'flutuar', 'flutuando', 'subir', 'subindo', 'planar', 'planando', 'viajar', 'viajando', 'explorar', 'explorando'],
  },
];

const SCENARIO_KEYWORDS: { id: CineScenarioId; words: string[] }[] = [
  { id: 'mar', words: ['mar', 'oceano', 'fundo do mar', 'aquario', 'coral', 'recife', 'praia', 'agua', 'lago', 'rio'] },
  { id: 'floresta', words: ['floresta', 'mata', 'selva', 'arvore', 'arvores', 'jardim', 'natureza', 'parque', 'campo', 'amazonia'] },
  { id: 'cidade', words: ['cidade', 'rua', 'predio', 'predios', 'estrada', 'avenida', 'bairro', 'urbano', 'transito'] },
  { id: 'laboratorio', words: ['laboratorio', 'escola', 'sala', 'oficina', 'fabrica', 'ciencia', 'experimento', 'microscopio'] },
  { id: 'espaco', words: ['espaco', 'sideral', 'planeta', 'planetas', 'galaxia', 'universo', 'estrela', 'estrelas', 'lua', 'orbita', 'sistema solar'] },
];

const DEFAULT_SCENARIO_BY_CHARACTER: Record<CineCharacterId, CineScenarioId> = {
  astronauta: 'espaco',
  foguete: 'espaco',
  borboleta: 'floresta',
  robo: 'laboratorio',
  peixe: 'mar',
  carro: 'cidade',
  gota: 'floresta',
};

const DEFAULT_ACTION_BY_CHARACTER: Record<CineCharacterId, CineActionId> = {
  astronauta: 'voar',
  foguete: 'voar',
  borboleta: 'voar',
  robo: 'luzes',
  peixe: 'nadar',
  carro: 'luzes',
  gota: 'pular',
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findAllMatches<T extends string>(
  normalized: string,
  entries: { id: T; words: string[] }[]
): T[] {
  const matched: T[] = [];
  for (const entry of entries) {
    for (const word of entry.words) {
      const pattern = new RegExp(`(?:^|\\s)${escapeRegExp(word)}(?:$|\\s)`, 'i');
      if (pattern.test(normalized)) {
        matched.push(entry.id);
        break;
      }
    }
  }
  return matched;
}

function findMatch<T extends string>(
  normalized: string,
  entries: { id: T; words: string[] }[]
): T | null {
  return findAllMatches(normalized, entries)[0] ?? null;
}

export function parseCinePrompt(rawPrompt: string): ParsedCineScene {
  const norm = normalizeText(rawPrompt || '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const matchedChars = findAllMatches(norm, CHARACTER_KEYWORDS);
  const matchedAction = findMatch(norm, ACTION_KEYWORDS);
  const matchedScenario = findMatch(norm, SCENARIO_KEYWORDS);

  const character: CineCharacterId =
    matchedChars[0] ??
    (matchedScenario === 'mar'
      ? 'peixe'
      : matchedScenario === 'cidade'
        ? 'carro'
        : matchedScenario === 'laboratorio'
          ? 'robo'
          : matchedScenario === 'floresta'
            ? 'borboleta'
            : 'astronauta');

  const secondaryCharacter: CineCharacterId | null =
    matchedChars[1] && matchedChars[1] !== character ? matchedChars[1] : null;

  const scenario: CineScenarioId = matchedScenario ?? DEFAULT_SCENARIO_BY_CHARACTER[character];
  const action: CineActionId = matchedAction ?? DEFAULT_ACTION_BY_CHARACTER[character];

  const recognizedStyle =
    norm.includes('aquarela') ||
    norm.includes('neon') ||
    norm.includes('luzes') ||
    norm.includes('brilhante') ||
    norm.includes('desenho');

  const style: CineStyleId = norm.includes('aquarela')
    ? 'aquarela'
    : norm.includes('neon') || norm.includes('luzes') || norm.includes('brilhante')
      ? 'neon'
      : 'desenho';

  return {
    character,
    secondaryCharacter,
    action,
    scenario,
    style,
    characterLabel: CHARACTER_META[character].label,
    secondaryCharacterLabel: secondaryCharacter
      ? CHARACTER_META[secondaryCharacter].label
      : null,
    actionLabel: ACTION_META[action].label,
    scenarioLabel: SCENARIO_META[scenario].label,
    originalPrompt: rawPrompt.trim(),
    matchedCharacter: matchedChars[0] ?? null,
    matchedAction,
    matchedScenario,
    recognized: {
      character: matchedChars.length > 0,
      action: matchedAction !== null,
      scenario: matchedScenario !== null,
      style: recognizedStyle,
    },
  };
}
