export type SiteId =
  | 'nova-guia'
  | 'trilhas-computacao'
  | 'estudio-svg'
  | 'cine-kids'
  | 'sistema-solar'
  | 'ciclo-agua'
  | 'planta-3d'
  | 'relevo-3d'
  | 'globo-3d'
  | 'solidos-3d'
  | 'matematica-lab'
  | 'biomas-brasil'
  | 'seguranca-digital'
  | 'busca-resultados'
  | 'bloqueado';

export type FilterStrictness = 'estrito' | 'guiado';

export interface BlockedDetails {
  attemptedInput: string;
  reasonTitle: string;
  reasonDescription: string;
  safetyTip: string;
  category: 'conteudo-improprio' | 'link-suspeito' | 'site-nao-verificado' | 'download-bloqueado';
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  siteId: SiteId;
  history: { url: string; siteId: SiteId; title: string; query?: string; blocked?: BlockedDetails }[];
  historyIndex: number;
  searchQuery?: string;
  blockedDetails?: BlockedDetails;
}

export interface EducationalSite {
  id: Exclude<SiteId, 'nova-guia' | 'busca-resultados' | 'bloqueado'>;
  title: string;
  shortTitle: string;
  url: string;
  domain: string;
  subject: string;
  gradeRange: string;
  summary: string;
  keywords: string[];
  accentColor: string;
  is3D: boolean;
}

export interface MissionStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface MissionDefinition {
  id: string;
  title: string;
  subject: string;
  bnccCode: string;
  targetUrl: string;
  badgeName: string;
  badgeIcon: 'planet' | 'droplet' | 'shield' | 'leaf' | 'mountain' | 'globe' | 'shapes' | 'calculator';
  starsReward: number;
  description: string;
  steps: { id: string; label: string }[];
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
  quizExplanation: string;
}

export interface BlockLogEntry {
  id: string;
  timestamp: string;
  category: BlockedDetails['category'];
  reasonTitle: string;
  // Armazena apenas a categoria e termo mascarado para conformidade LGPD sem identificar o aluno
  maskedPattern: string;
}

// ============================================================================
// TRILHAS DE COMPUTAÇÃO BNCC (1º AO 5º ANO — 41 MISSÕES + 9 EF15CO)
// ============================================================================

export type SchoolYear = 1 | 2 | 3 | 4 | 5;

export type ComputingAxis =
  | 'pensamento-computacional'
  | 'mundo-digital'
  | 'cultura-digital';

export type StageSkillCode =
  | 'EF15CO01'
  | 'EF15CO02'
  | 'EF15CO03'
  | 'EF15CO04'
  | 'EF15CO05'
  | 'EF15CO06'
  | 'EF15CO07'
  | 'EF15CO08'
  | 'EF15CO09';

export type MissionStatus = 'disponivel' | 'em-andamento' | 'concluida';

export type ComputingIllustrationId =
  | 'lab-shapes'
  | 'backpack-steps'
  | 'algorithm-robot'
  | 'notice-formats'
  | 'symbol-code'
  | 'camera-artifact'
  | 'safe-shield'
  | 'chair-model'
  | 'repeat-loop'
  | 'machines-compare'
  | 'hardware-software'
  | 'tech-places'
  | 'device-care'
  | 'logic-scene'
  | 'library-loop'
  | 'school-fair'
  | 'vote-chart'
  | 'data-structures'
  | 'io-devices'
  | 'browser-search'
  | 'digital-poster'
  | 'privacy-chat'
  | 'matrix-map'
  | 'book-catalog'
  | 'nested-loops'
  | 'binary-image'
  | 'pixel-rgb'
  | 'slides-editor'
  | 'ethical-form'
  | 'source-check'
  | 'book-list'
  | 'school-graph'
  | 'logic-gates'
  | 'if-else-flow'
  | 'computer-parts'
  | 'cloud-local'
  | 'os-hub'
  | 'news-detective'
  | 'license-credits'
  | 'work-evolution'
  | 'tool-chooser';

export type InteractiveActivityConfig =
  | {
      kind: 'classify';
      prompt: string;
      categories: { id: string; label: string }[];
      items: { id: string; label: string; correctCategoryId: string; hint?: string }[];
      successMessage: string;
      extraNote?: string;
    }
  | {
      kind: 'order-steps';
      prompt: string;
      steps: { id: string; text: string }[];
      correctOrderIds: string[];
      acceptedOrderIds?: string[][];
      revealKeyword?: string;
      successMessage: string;
    }
  | {
      kind: 'match-pairs';
      prompt: string;
      leftLabel: string;
      rightLabel: string;
      pairs: { id: string; left: string; right: string; feedback: string }[];
      successMessage: string;
    }
  | {
      kind: 'info-formats';
      prompt: string;
      messageText: string;
      pictogramLabel: string;
      audioScript: string;
      question: string;
      options: string[];
      correctIndex: number;
      successMessage: string;
    }
  | {
      kind: 'symbol-coder';
      prompt: string;
      legend: { symbol: string; meaning: string }[];
      encodeTarget: string;
      expectedSymbols: string[];
      decodeCode: string;
      decodeOptions: string[];
      correctDecodeIndex: number;
      successMessage: string;
    }
  | {
      kind: 'safety-scenario';
      prompt: string;
      simulationBanner: string;
      scenarios: {
        id: string;
        fakeUrl: string;
        message: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }[];
      successMessage: string;
    }
  | {
      kind: 'block-sequence';
      prompt: string;
      variant: 'simple-algorithm' | 'repeat-3' | 'machine-commands' | 'while-books' | 'nested-loop' | 'if-else';
      availableBlocks: { id: string; label: string }[];
      targetSequenceIds: string[];
      comparisonNote?: { vague: string; precise: string };
      machineTabs?: { id: string; name: string; commands: string[] }[];
      conditionalTests?: { inputLabel: string; expectedBranch: string }[];
      revealKeyword?: string;
      successMessage: string;
    }
  | {
      kind: 'logic-gate';
      prompt: string;
      mode: 'negation' | 'compound';
      sceneDescription: string;
      statements: {
        id: string;
        text: string;
        baseValue: boolean;
        operator?: 'NAO' | 'E' | 'OU';
        secondText?: string;
        secondValue?: boolean;
        expectedResult: boolean;
        explanation: string;
      }[];
      successMessage: string;
    }
  | {
      kind: 'data-tally';
      prompt: string;
      rawRecords: { id: string; voter: string; choice: string }[];
      choices: string[];
      winnerQuestion: string;
      successMessage: string;
    }
  | {
      kind: 'browser-research-mission';
      prompt: string;
      targetKeyword: string;
      successMessage: string;
    }
  | {
      kind: 'digital-creator';
      prompt: string;
      mode: 'two-formats' | 'text-and-slides' | 'license-credits' | 'work-before-after';
      theme: string;
      successMessage: string;
    }
  | {
      kind: 'matrix-grid';
      prompt: string;
      rows: number;
      cols: number;
      initialGrid: string[][];
      tasks: {
        id: string;
        instruction: string;
        targetRow: number;
        targetCol: number;
        expectedValue: string;
      }[];
      palette: { value: string; label: string }[];
      successMessage: string;
    }
  | {
      kind: 'record-editor';
      prompt: string;
      initialRecords: { id: string; titulo: string; autor: string; categoria: string }[];
      goalInstruction: string;
      targetRecordId: string;
      expectedCategory: string;
      expectedAuthor?: string;
      successMessage: string;
    }
  | {
      kind: 'pixel-rgb';
      prompt: string;
      mode: 'code-reconstruct' | 'rgb-paint';
      gridSize: number;
      targetCode: string;
      successMessage: string;
    }
  | {
      kind: 'source-detective';
      prompt: string;
      mode: 'compare-pages' | 'investigate-news';
      pages: {
        id: string;
        title: string;
        url: string;
        author: string;
        date: string;
        origin: string;
        evidence: string;
        summary: string;
        reliable: boolean;
      }[];
      checklistItems: { id: string; label: string; required: boolean }[];
      conclusionOptions?: string[];
      correctConclusionIndex?: number;
      reasonOptions?: string[];
      correctReasonIndex?: number;
      successMessage: string;
    }
  | {
      kind: 'list-editor';
      prompt: string;
      initialItems: string[];
      itemToAdd: string;
      itemToRemove: string;
      expectedFirstItem: string;
      successMessage: string;
    }
  | {
      kind: 'graph-builder';
      prompt: string;
      nodes: { id: string; label: string; x: number; y: number }[];
      initialEdges: { from: string; to: string; open: boolean }[];
      startNodeId: string;
      endNodeId: string;
      blockedEdgeFrom: string;
      blockedEdgeTo: string;
      successMessage: string;
    }
  | {
      kind: 'os-storage-sim';
      prompt: string;
      mode: 'local-vs-remote' | 'os-coordinator';
      successMessage: string;
    };

export interface ComputingMission {
  id: string;
  code: string;
  year: SchoolYear;
  axis: ComputingAxis;
  stageSkill: StageSkillCode;
  relatedStageSkills?: StageSkillCode[];
  title: string;
  objectiveSimple: string;
  learningAction: string;
  illustrationId: ComputingIllustrationId;
  illustrationAlt: string;
  starsReward: number;
  guidedExample: {
    heading: string;
    summary: string;
    steps: string[];
    speechText: string;
  };
  interactiveTask: InteractiveActivityConfig;
  challenge: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    speechText: string;
  };
}

export interface StageSkillDefinition {
  code: StageSkillCode;
  title: string;
  description: string;
}
