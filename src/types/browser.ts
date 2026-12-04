export type SiteId =
  | 'nova-guia'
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
