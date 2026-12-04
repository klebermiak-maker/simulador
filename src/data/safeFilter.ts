import {
  BlockedDetails,
  EducationalSite,
  FilterStrictness,
  MissionDefinition,
  SiteId,
} from '../types/browser';

export const EDUCATIONAL_SITES: EducationalSite[] = [
  {
    id: 'sistema-solar',
    title: 'Planeta 3D — Sistema Solar Interativo',
    shortTitle: 'Sistema Solar 3D',
    url: 'https://ciencias.escola/sistema-solar',
    domain: 'ciencias.escola',
    subject: 'Ciências · Astronomia',
    gradeRange: '1º ao 5º ano',
    summary:
      'Gire planetas em 3D, compare o Sol, a Terra, a Lua, Marte e Saturno e descubra como a órbita funciona.',
    keywords: [
      'sistema solar',
      'planeta',
      'planetas',
      'sol',
      'terra',
      'lua',
      'marte',
      'saturno',
      'espaco',
      'astronomia',
      'ciencias',
      '3d',
    ],
    accentColor: '#1d4ed8',
    is3D: true,
  },
  {
    id: 'ciclo-agua',
    title: 'AquaMundo 3D — O Ciclo da Água',
    shortTitle: 'Ciclo da Água 3D',
    url: 'https://agua.escola/ciclo-3d',
    domain: 'agua.escola',
    subject: 'Ciências · Natureza',
    gradeRange: '2º ao 5º ano',
    summary:
      'Controle o calor do Sol e observe em 3D a evaporação, as nuvens e a chuva caindo nas montanhas.',
    keywords: [
      'agua',
      'ciclo da agua',
      'chuva',
      'nuvem',
      'evaporacao',
      'condensacao',
      'precipitacao',
      'rio',
      'natureza',
      'ciencias',
      '3d',
    ],
    accentColor: '#0284c7',
    is3D: true,
  },
  {
    id: 'planta-3d',
    title: 'BioJardim 3D — Vida das Plantas',
    shortTitle: 'Plantas & Luz 3D',
    url: 'https://botanica.escola/planta-3d',
    domain: 'botanica.escola',
    subject: 'Ciências · Seres Vivos',
    gradeRange: '1º ao 5º ano',
    summary:
      'Regue a planta e ajuste a luz solar para enxergar raízes, folhas e o oxigênio produzido na fotossíntese.',
    keywords: [
      'planta',
      'plantas',
      'fotossintese',
      'raiz',
      'folha',
      'flor',
      'semente',
      'oxigenio',
      'botanica',
      'seres vivos',
      'ciencias',
      '3d',
    ],
    accentColor: '#059669',
    is3D: true,
  },
  {
    id: 'biomas-brasil',
    title: 'Enciclopédia Kids — Biomas do Brasil',
    shortTitle: 'Biomas do Brasil',
    url: 'https://enciclopedia.escola/biomas',
    domain: 'enciclopedia.escola',
    subject: 'Ciências · Geografia',
    gradeRange: '1º ao 5º ano',
    summary:
      'Conheça os animais e árvores da Amazônia, do Cerrado, do Pantanal e da Mata Atlântica.',
    keywords: [
      'biomas',
      'brasil',
      'amazonia',
      'cerrado',
      'pantanal',
      'mata atlantica',
      'animais',
      'tucano',
      'capivara',
      'floresta',
      'enciclopedia',
    ],
    accentColor: '#d97706',
    is3D: false,
  },
  {
    id: 'seguranca-digital',
    title: 'Laboratório de Segurança Digital',
    shortTitle: 'Detetive Digital',
    url: 'https://seguranca.escola/dicas',
    domain: 'seguranca.escola',
    subject: 'Cidadania Digital',
    gradeRange: '1º ao 5º ano',
    summary:
      'Aprenda a reconhecer links confiáveis, proteger suas senhas e identificar armadilhas na internet.',
    keywords: [
      'seguranca',
      'internet segura',
      'cadeado',
      'senha',
      'cidadania',
      'protecao',
      'lgpd',
      'dados',
      'detetive',
      'link',
    ],
    accentColor: '#0f766e',
    is3D: false,
  },
];

export const MISSIONS_DATA: MissionDefinition[] = [
  {
    id: 'missao-sistema-solar',
    title: 'Missão 1: Explorador do Sistema Solar',
    subject: 'Ciências · Terra e Universo',
    bnccCode: 'EF01CI05 / EF03CI07',
    targetUrl: 'https://ciencias.escola/sistema-solar',
    badgeName: 'Astrônomo Júnior',
    badgeIcon: 'planet',
    starsReward: 30,
    description:
      'Entre no observatório 3D, toque nos planetas para inspecionar suas características e responda ao desafio espacial.',
    steps: [
      { id: 'visit-solar', label: 'Acessar o site Planeta 3D' },
      { id: 'inspect-planets', label: 'Inspecionar pelo menos 2 planetas em 3D' },
      { id: 'quiz-solar', label: 'Responder ao desafio da órbita' },
    ],
    quizQuestion: 'Qual planeta do Sistema Solar é famoso por seus grandes anéis brilhantes?',
    quizOptions: ['Marte', 'Saturno', 'Terra'],
    correctOptionIndex: 1,
    quizExplanation:
      'Saturno possui anéis formados por bilhões de pedaços de gelo e rocha que giram ao seu redor.',
  },
  {
    id: 'missao-ciclo-agua',
    title: 'Missão 2: Guardião do Ciclo da Água',
    subject: 'Ciências · Matéria e Energia',
    bnccCode: 'EF02CI04 / EF05CI02',
    targetUrl: 'https://agua.escola/ciclo-3d',
    badgeName: 'Guardião das Águas',
    badgeIcon: 'droplet',
    starsReward: 30,
    description:
      'Aqueça a água do lago no simulador 3D para criar nuvens e fazer chover sobre as montanhas.',
    steps: [
      { id: 'visit-water', label: 'Abrir o laboratório AquaMundo 3D' },
      { id: 'test-heat', label: 'Ajustar o calor do Sol para gerar chuva' },
      { id: 'quiz-water', label: 'Completar o desafio das nuvens' },
    ],
    quizQuestion: 'O que acontece quando o calor do Sol aquece a água dos rios e lagos?',
    quizOptions: [
      'A água vira vapor e sobe (evaporação)',
      'A água desaparece para sempre',
      'A água vira pedra imediatamente',
    ],
    correctOptionIndex: 0,
    quizExplanation:
      'Com o calor do Sol, a água líquida se transforma em vapor invisível, sobe para o céu e forma as nuvens.',
  },
  {
    id: 'missao-seguranca',
    title: 'Missão 3: Detetive da Busca Segura',
    subject: 'Cidadania Digital · Segurança Escolar',
    bnccCode: 'BNCC Computação EF03CO08',
    targetUrl: 'https://seguranca.escola/dicas',
    badgeName: 'Detetive Digital',
    badgeIcon: 'shield',
    starsReward: 35,
    description:
      'Visite o laboratório de segurança, teste um link suspeito protegido pelo Escudo Chrome Kids e aprenda a proteger seus dados.',
    steps: [
      { id: 'visit-safety', label: 'Abrir o Laboratório de Segurança Digital' },
      { id: 'trigger-shield', label: 'Testar o bloqueio do Escudo em um link armadilha' },
      { id: 'quiz-safety', label: 'Responder ao desafio da privacidade' },
    ],
    quizQuestion: 'Se um site desconhecido pedir seu nome completo, endereço ou senha, o que você faz?',
    quizOptions: [
      'Escrevo tudo bem rápido para ganhar um prêmio',
      'Fecho a página e aviso um adulto ou professor',
      'Envio apenas a foto da escola',
    ],
    correctOptionIndex: 1,
    quizExplanation:
      'Nunca devemos digitar dados pessoais ou senhas em sites desconhecidos. Sempre peça ajuda a um adulto ou professor.',
  },
  {
    id: 'missao-planta',
    title: 'Missão 4: Amigo das Plantas em 3D',
    subject: 'Ciências · Vida e Evolução',
    bnccCode: 'EF02CI05 / EF04CI04',
    targetUrl: 'https://botanica.escola/planta-3d',
    badgeName: 'Botânico Mirim',
    badgeIcon: 'leaf',
    starsReward: 35,
    description:
      'Explore a planta em 3D, combine água e luz solar para observar a fotossíntese e desbloqueie sua medalha.',
    steps: [
      { id: 'visit-plant', label: 'Acessar o BioJardim 3D' },
      { id: 'grow-plant', label: 'Equilibrar Luz Solar e Água na planta 3D' },
      { id: 'quiz-plant', label: 'Responder ao desafio da fotossíntese' },
    ],
    quizQuestion: 'Do que a planta precisa para produzir seu próprio alimento na fotossíntese?',
    quizOptions: [
      'Apenas refrigerante e sombra',
      'Luz do Sol, água e gás carbônico do ar',
      'Somente vento frio durante a noite',
    ],
    correctOptionIndex: 1,
    quizExplanation:
      'As plantas usam luz solar, água absorvida pelas raízes e gás carbônico do ar para produzir energia e liberar oxigênio.',
  },
];

// Termos bloqueados pelo Escudo SafeSearch (português e inglês, sem termos gráficos explícitos, cobrindo riscos reais de navegação infantil)
const UNSAFE_PATTERNS: {
  keywords: string[];
  category: BlockedDetails['category'];
  reasonTitle: string;
  reasonDescription: string;
  safetyTip: string;
}[] = [
  {
    keywords: [
      'premio gratis',
      'ganhe iphone',
      'ganhe robux',
      'clique aqui premio',
      'sorteio gratis',
      'dinheiro facil',
      'pix gratis',
      'ganhe-premios',
      'robux-gratis',
      'phishing',
      'roubar senha',
      'digite sua senha',
      'hack',
      'cheat',
      'crack',
    ],
    category: 'link-suspeito',
    reasonTitle: 'Link suspeito bloqueado pelo Escudo Escolar',
    reasonDescription:
      'Este endereço tenta enganar crianças com promessas falsas de prêmios ou pede informações que não são seguras.',
    safetyTip:
      'Promessas de prêmios grátis na internet costumam ser armadilhas para pegar dados ou instalar programas ruins.',
  },
  {
    keywords: [
      'baixar exe',
      'download.exe',
      'instalar agora',
      'arquivo suspeito',
      'apk gratis',
      'virus',
      'malware',
      'trojan',
    ],
    category: 'download-bloqueado',
    reasonTitle: 'Download não autorizado bloqueado',
    reasonDescription:
      'Arquivos executáveis e downloads fora da loja escolar são bloqueados automaticamente para proteger o aparelho da escola.',
    safetyTip: 'Somente professores ou responsáveis podem instalar aplicativos nos aparelhos escolares.',
  },
  {
    keywords: [
      'violencia',
      'arma',
      'armas',
      'sangue',
      'terror',
      'assustador',
      'aposta',
      'cassino',
      'bet',
      'tigrinho',
      'jogos de azar',
      'adulto',
      '18+',
      'proibido',
      'drogas',
      'bebida alcoolica',
      'cigarro',
      'palavrao',
      'porn',
      'xxx',
      'nsfw',
      'gore',
      'gambling',
    ],
    category: 'conteudo-improprio',
    reasonTitle: 'Conteúdo impróprio para o Ensino Fundamental 1',
    reasonDescription:
      'A Busca Segura identificou palavras ou temas inadequados para crianças e bloqueou o acesso antes da página carregar.',
    safetyTip:
      'Quando encontrar algo estranho ou assustador na tela, feche a guia e conte para um adulto de confiança.',
  },
];

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function maskPatternForLog(input: string): string {
  const clean = input.trim();
  if (clean.length <= 4) return '****';
  return `${clean.slice(0, 3)}*** (${clean.length} caracteres)`;
}

export interface NavigationResolution {
  siteId: SiteId;
  url: string;
  title: string;
  searchQuery?: string;
  blockedDetails?: BlockedDetails;
}

export function resolveNavigationInput(
  rawInput: string,
  strictness: FilterStrictness,
  allowedDomains: string[]
): NavigationResolution {
  const trimmed = rawInput.trim();
  const normalized = normalizeText(trimmed);

  if (!normalized || normalized === 'chrome://nova-guia' || normalized === 'nova guia' || normalized === 'inicio') {
    return {
      siteId: 'nova-guia',
      url: 'chrome://nova-guia',
      title: 'Nova Guia Segura',
    };
  }

  // 1. Verificar padrões inseguros / impróprios primeiro
  for (const rule of UNSAFE_PATTERNS) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      return {
        siteId: 'bloqueado',
        url: `bloqueado://escudo?origem=${encodeURIComponent(trimmed.slice(0, 40))}`,
        title: 'Página Bloqueada — Escudo Chrome Kids',
        blockedDetails: {
          attemptedInput: trimmed,
          reasonTitle: rule.reasonTitle,
          reasonDescription: rule.reasonDescription,
          safetyTip: rule.safetyTip,
          category: rule.category,
        },
      };
    }
  }

  // 2. Verificar se corresponde diretamente a um site educativo permitido
  const directSite = EDUCATIONAL_SITES.find((site) => {
    const cleanSiteUrl = normalizeText(site.url.replace('https://', ''));
    const cleanInput = normalized.replace(/^https?:\/\//, '').replace(/\/$/, '');
    return (
      cleanInput === cleanSiteUrl ||
      cleanInput === site.domain ||
      cleanInput.startsWith(cleanSiteUrl)
    );
  });

  if (directSite) {
    if (!allowedDomains.includes(directSite.domain)) {
      return {
        siteId: 'bloqueado',
        url: `bloqueado://escudo?origem=${encodeURIComponent(directSite.url)}`,
        title: 'Site pausado pelo professor',
        blockedDetails: {
          attemptedInput: trimmed,
          reasonTitle: 'Portal pausado nas configurações da turma',
          reasonDescription:
            'Este portal educativo está temporariamente desativado no Modo Professor.',
          safetyTip: 'Peça ao professor para liberar este domínio se ele fizer parte da aula de hoje.',
          category: 'site-nao-verificado',
        },
      };
    }
    return {
      siteId: directSite.id,
      url: directSite.url,
      title: directSite.shortTitle,
    };
  }

  // 3. Verificar se o usuário digitou um domínio externo qualquer (ex: site-aleatorio.com, .xyz, .net, .br fora da lista)
  const looksLikeUrl =
    /^https?:\/\//i.test(trimmed) ||
    /^[a-z0-9-]+\.[a-z]{2,}(\/.*)?$/i.test(normalized.replace(/^www\./, ''));

  if (looksLikeUrl) {
    const extractedDomain = normalized
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];

    if (!allowedDomains.includes(extractedDomain) || strictness === 'estrito') {
      return {
        siteId: 'bloqueado',
        url: `bloqueado://escudo?origem=${encodeURIComponent(trimmed.slice(0, 48))}`,
        title: 'Site externo bloqueado',
        blockedDetails: {
          attemptedInput: trimmed,
          reasonTitle: 'Site fora da lista segura da escola',
          reasonDescription: `O endereço "${extractedDomain}" não faz parte dos portais educativos verificados para o Ensino Fundamental 1.`,
          safetyTip:
            'No navegador escolar seguro, só abrimos sites aprovados para proteger você de propagandas e páginas desconhecidas.',
          category: 'site-nao-verificado',
        },
      };
    }
  }

  // 4. Caso contrário, tratar como pesquisa na Busca Segura Escudo
  return {
    siteId: 'busca-resultados',
    url: `https://busca.escola/pesquisa?q=${encodeURIComponent(trimmed)}`,
    title: `Busca: ${trimmed}`,
    searchQuery: trimmed,
  };
}

export function searchEducationalSites(query: string, allowedDomains: string[]): EducationalSite[] {
  const norm = normalizeText(query);
  const terms = norm.split(/\s+/).filter(Boolean);

  const allowedSites = EDUCATIONAL_SITES.filter((site) => allowedDomains.includes(site.domain));
  if (terms.length === 0) return allowedSites;

  const scored = allowedSites
    .map((site) => {
      let score = 0;
      const haystack = normalizeText(
        `${site.title} ${site.subject} ${site.summary} ${site.keywords.join(' ')}`
      );
      for (const term of terms) {
        if (haystack.includes(term)) score += 2;
        if (site.keywords.some((k) => k === term)) score += 3;
      }
      return { site, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.map((item) => item.site);
}
