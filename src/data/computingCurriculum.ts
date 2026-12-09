import {
  ComputingAxis,
  ComputingMission,
  SchoolYear,
  StageSkillCode,
  StageSkillDefinition,
} from '../types/browser';
import { COMPUTING_MISSIONS_1_TO_3 } from './computingMissions1to3';
import { COMPUTING_MISSIONS_4_TO_5 } from './computingMissions4to5';

export const COMPUTING_AXES: {
  id: ComputingAxis;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'pensamento-computacional',
    label: 'Pensamento Computacional',
    shortLabel: 'Pensamento Computacional',
    description: 'Algoritmos, organização de dados, decomposição, lógica e abstração.',
  },
  {
    id: 'mundo-digital',
    label: 'Mundo Digital',
    shortLabel: 'Mundo Digital',
    description: 'Codificação de informações, dispositivos físicos, programas e sistemas operacionais.',
  },
  {
    id: 'cultura-digital',
    label: 'Cultura Digital',
    shortLabel: 'Cultura Digital',
    description: 'Pesquisa segura, criação digital, checagem de fontes, ética e privacidade.',
  },
];

export const STAGE_SKILLS: StageSkillDefinition[] = [
  {
    code: 'EF15CO01',
    title: 'Estruturas de informação',
    description: 'Organizar, classificar e representar informações em conjuntos, tabelas, fichas, matrizes, listas e grafos.',
  },
  {
    code: 'EF15CO02',
    title: 'Algoritmos',
    description: 'Criar, ordenar e executar sequências de instruções com repetições e decisões condicionais.',
  },
  {
    code: 'EF15CO03',
    title: 'Lógica',
    description: 'Avaliar afirmações verdadeiras e falsas e combinar condições com NÃO, E e OU.',
  },
  {
    code: 'EF15CO04',
    title: 'Decomposição',
    description: 'Dividir problemas maiores em subproblemas menores, resolver as partes e integrar resultados.',
  },
  {
    code: 'EF15CO05',
    title: 'Codificação',
    description: 'Representar, codificar e reconstruir mensagens e imagens em diferentes formatos, símbolos e pixels RGB.',
  },
  {
    code: 'EF15CO06',
    title: 'Componentes dos dispositivos',
    description: 'Reconhecer artefatos computacionais, hardware, software, entrada, saída, processamento e armazenamento.',
  },
  {
    code: 'EF15CO07',
    title: 'Sistemas operacionais',
    description: 'Compreender o gerenciamento de programas, arquivos locais/remotos e dispositivos pelo sistema operacional.',
  },
  {
    code: 'EF15CO08',
    title: 'Pesquisa, expressão e resolução de problemas',
    description: 'Pesquisar com critério, criar produções digitais em múltiplos formatos e escolher ferramentas adequadas.',
  },
  {
    code: 'EF15CO09',
    title: 'Uso seguro, ético e responsável',
    description: 'Proteger dados pessoais, respeitar privacidade, licenças e créditos e avaliar impactos da tecnologia.',
  },
];

export const COMPUTING_MISSIONS: ComputingMission[] = [
  ...COMPUTING_MISSIONS_1_TO_3,
  ...COMPUTING_MISSIONS_4_TO_5,
];

export const SCHOOL_YEARS: { year: SchoolYear; label: string; subtitle: string }[] = [
  { year: 1, label: '1º Ano', subtitle: '7 missões · Caixa alta e áudio' },
  { year: 2, label: '2º Ano', subtitle: '6 missões · Caixa alta e áudio' },
  { year: 3, label: '3º Ano', subtitle: '9 missões · Lógica, dados e busca' },
  { year: 4, label: '4º Ano', subtitle: '8 missões · Matrizes, RGB e fontes' },
  { year: 5, label: '5º Ano', subtitle: '11 missões · Grafos, SO e cidadania' },
];

export function getMissionsByYear(year: SchoolYear): ComputingMission[] {
  return COMPUTING_MISSIONS.filter((m) => m.year === year);
}

export function getMissionsByYearAndAxis(
  year: SchoolYear,
  axis: ComputingAxis
): ComputingMission[] {
  return COMPUTING_MISSIONS.filter((m) => m.year === year && m.axis === axis);
}

export function getStageSkillSummary(): {
  skill: StageSkillDefinition;
  missions: ComputingMission[];
}[] {
  return STAGE_SKILLS.map((skill) => ({
    skill,
    // Cada missão possui exatamente uma habilidade de etapa principal (contagem única = 41 missões)
    missions: COMPUTING_MISSIONS.filter((m) => m.stageSkill === skill.code),
  }));
}

export function getStageSkillByCode(code: StageSkillCode): StageSkillDefinition {
  return STAGE_SKILLS.find((s) => s.code === code) || STAGE_SKILLS[0];
}

export function getAxisLabel(axis: ComputingAxis): string {
  return COMPUTING_AXES.find((a) => a.id === axis)?.label || axis;
}
