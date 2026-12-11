import {
  BlockedDetails,
  ComputingMission,
  EducationalSite,
  FilterStrictness,
  MissionDefinition,
  SchoolYear,
  SiteId,
} from '../types/browser';
import { COMPUTING_MISSIONS } from './computingCurriculum';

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
    id: 'relevo-3d',
    title: 'GeoRelevo 3D — Vulcão, Planalto e Planície',
    shortTitle: 'Relevo & Vulcão 3D',
    url: 'https://relevo.escola/relevo-3d',
    domain: 'relevo.escola',
    subject: 'Geografia · Relevo e Paisagem',
    gradeRange: '2º ao 5º ano',
    summary:
      'Explore montanhas, chapadas, rios e o litoral em 3D, observe as camadas do solo e ative a erupção do vulcão.',
    keywords: [
      'geografia',
      'relevo',
      'vulcao',
      'erupcao',
      'montanha',
      'planalto',
      'chapada',
      'planicie',
      'cachoeira',
      'litoral',
      'rio',
      'magma',
      'lava',
      'paisagem',
      'solo',
      'ciencias',
      '3d',
    ],
    accentColor: '#c2410c',
    is3D: true,
  },
  {
    id: 'globo-3d',
    title: 'Globo Terrestre 3D — Continentes, Dia e Noite',
    shortTitle: 'Globo Terrestre 3D',
    url: 'https://globo.escola/globo-3d',
    domain: 'globo.escola',
    subject: 'Geografia & Ciências · Terra',
    gradeRange: '1º ao 5º ano',
    summary:
      'Gire o globo escolar em 3D, localize o Brasil e os continentes e veja como a rotação da Terra cria o dia e a noite.',
    keywords: [
      'globo',
      'terra',
      'continentes',
      'brasil',
      'africa',
      'europa',
      'asia',
      'oceania',
      'australia',
      'antartida',
      'oceano',
      'dia e noite',
      'rotacao',
      'equador',
      'mapa',
      'geografia',
      'ciencias',
      '3d',
    ],
    accentColor: '#0369a1',
    is3D: true,
  },
  {
    id: 'solidos-3d',
    title: 'GeoFormas 3D — Sólidos Geométricos',
    shortTitle: 'Sólidos 3D',
    url: 'https://geometria.escola/solidos-3d',
    domain: 'geometria.escola',
    subject: 'Matemática · Geometria 3D',
    gradeRange: '1º ao 5º ano',
    summary:
      'Gire cubo, pirâmide, cilindro, cone e esfera em 3D, destaque vértices e arestas e abra as faces no modo Raio-X.',
    keywords: [
      'matematica',
      'geometria',
      'solidos',
      'solidos geometricos',
      'formas',
      'cubo',
      'piramide',
      'cilindro',
      'cone',
      'esfera',
      'faces',
      'arestas',
      'vertices',
      'poliedros',
      '3d',
    ],
    accentColor: '#4f46e5',
    is3D: true,
  },
  {
    id: 'matematica-lab',
    title: 'MatLab Kids — Frações e Material Dourado',
    shortTitle: 'Frações & Base 10',
    url: 'https://matematica.escola/laboratorio',
    domain: 'matematica.escola',
    subject: 'Matemática · Números e Frações',
    gradeRange: '1º ao 5º ano',
    summary:
      'Monte frações cortando pizzas e barras interativas e forme centenas, dezenas e unidades com o Material Dourado.',
    keywords: [
      'matematica',
      'fracao',
      'fracoes',
      'pizza',
      'metade',
      'numerador',
      'denominador',
      'material dourado',
      'base 10',
      'centena',
      'dezena',
      'unidade',
      'numeros',
      'soma',
      'contas',
      'calculo',
    ],
    accentColor: '#7c3aed',
    is3D: false,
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
      'Conheça os animais, plantas e paisagens dos 6 biomas brasileiros: Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa.',
    keywords: [
      'biomas',
      'brasil',
      'amazonia',
      'cerrado',
      'caatinga',
      'pantanal',
      'pampa',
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
  {
    id: 'trilhas-computacao',
    title: 'Trilhas de Computação — 1º ao 5º Ano (BNCC)',
    shortTitle: 'Missões de Computação',
    url: 'https://computacao.escola/trilhas',
    domain: 'computacao.escola',
    subject: 'Computação · BNCC 1º ao 5º Ano',
    gradeRange: '1º ao 5º ano',
    summary:
      '41 missões jogáveis organizadas por ano escolar nos eixos Pensamento Computacional, Mundo Digital e Cultura Digital.',
    keywords: [
      'computacao',
      'missoes de computacao',
      'trilhas',
      'bncc',
      'algoritmo',
      'algoritmos',
      'logica',
      'programacao',
      'pensamento computacional',
      'mundo digital',
      'cultura digital',
      'pixel',
      'rgb',
      'grafo',
      'grafos',
      'matriz',
      'sistema operacional',
    ],
    accentColor: '#1d4ed8',
    is3D: false,
  },
  {
    id: 'estudio-svg',
    title: 'Estúdio SVG — Camadas Vetoriais Editáveis',
    shortTitle: 'Estúdio SVG',
    url: 'https://estudio-svg.kids',
    domain: 'estudio-svg.kids',
    subject: 'Computação & Arte Digital · BNCC',
    gradeRange: '1º ao 5º ano',
    summary:
      'Monte ilustrações em camadas editáveis, recolora elementos, organize sobreposição, use kits instantâneos e exporte em SVG ou PNG.',
    keywords: [
      'estudio svg',
      'svg',
      'camadas',
      'desenho',
      'vetorial',
      'ilustracao',
      'robo explorador',
      'ciclo da agua',
      'cores',
      'decomposicao',
    ],
    accentColor: '#4f46e5',
    is3D: false,
  },
  {
    id: 'cine-kids',
    title: 'Cine Kids IA — Animação & Detetive de Mídias',
    shortTitle: 'Cine Kids IA',
    url: 'https://cine-kids.edu',
    domain: 'cine-kids.edu',
    subject: 'Cultura Digital & Escrita · BNCC',
    gradeRange: '1º ao 5º ano',
    summary:
      'Crie roteiros com Blocos Mágicos ou Modo Diretor Escritor, gere vídeos educativos seguros com IA e jogue o desafio Detetive Digital.',
    keywords: [
      'cine kids',
      'cine kids ia',
      'video',
      'animacao',
      'roteiro',
      'prompt',
      'blocos magicos',
      'diretor escritor',
      'inteligencia artificial',
      'ia',
    ],
    accentColor: '#e11d48',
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
    bnccCode: 'BNCC Computação EF03CO09',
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
  {
    id: 'missao-relevo',
    title: 'Missão 5: Explorador do Relevo e Vulcão 3D',
    subject: 'Geografia · Paisagens e Relevo',
    bnccCode: 'EF03GE04 / EF04GE11',
    targetUrl: 'https://relevo.escola/relevo-3d',
    badgeName: 'Geógrafo Explorador',
    badgeIcon: 'mountain',
    starsReward: 40,
    description:
      'Visite a maquete de relevo em 3D, observe o planalto, a planície com rio e ative o vulcão para entender como a Terra se transforma.',
    steps: [
      { id: 'visit-relevo', label: 'Abrir o laboratório GeoRelevo 3D' },
      { id: 'explore-relevo', label: 'Explorar o relevo e ativar a erupção do vulcão' },
      { id: 'quiz-relevo', label: 'Responder ao desafio das formas de relevo' },
    ],
    quizQuestion: 'Qual forma de relevo tem superfície mais alta e topo achatado, muito comum nas chapadas do Brasil?',
    quizOptions: ['Planície litorânea', 'Planalto (chapada)', 'Fundo do oceano'],
    correctOptionIndex: 1,
    quizExplanation:
      'Os planaltos são terrenos mais elevados, muitas vezes com topo plano como as chapadas, onde nascem vários rios e cachoeiras.',
  },
  {
    id: 'missao-globo',
    title: 'Missão 6: Navegador do Globo Terrestre 3D',
    subject: 'Geografia & Ciências · Nosso Planeta',
    bnccCode: 'EF01CI06 / EF05CI11',
    targetUrl: 'https://globo.escola/globo-3d',
    badgeName: 'Navegador do Globo',
    badgeIcon: 'globe',
    starsReward: 40,
    description:
      'Explore os continentes no globo 3D e gire a Terra para descobrir por que existe dia de um lado do planeta e noite do outro.',
    steps: [
      { id: 'visit-globo', label: 'Acessar o Globo Terrestre 3D' },
      { id: 'explore-globo', label: 'Explorar continentes e girar o horário solar' },
      { id: 'quiz-globo', label: 'Completar o desafio do Dia e da Noite' },
    ],
    quizQuestion: 'O que faz acontecer o dia e a noite no planeta Terra?',
    quizOptions: [
      'A rotação da Terra girando em torno do seu próprio eixo',
      'As nuvens apagando o Sol toda noite',
      'O vento empurrando os continentes pelo mar',
    ],
    correctOptionIndex: 0,
    quizExplanation:
      'A Terra gira em torno do seu próprio eixo a cada 24 horas: o lado voltado para o Sol fica de dia e o lado oposto fica de noite.',
  },
  {
    id: 'missao-solidos',
    title: 'Missão 7: Mestre dos Sólidos Geométricos 3D',
    subject: 'Matemática · Geometria Espacial',
    bnccCode: 'EF03MA13 / EF05MA16',
    targetUrl: 'https://geometria.escola/solidos-3d',
    badgeName: 'Arquiteto 3D',
    badgeIcon: 'shapes',
    starsReward: 40,
    description:
      'Inspecione sólidos geométricos em 3D, destaque vértices e arestas e descubra quais formas têm faces planas ou superfícies curvas.',
    steps: [
      { id: 'visit-solidos', label: 'Abrir o laboratório GeoFormas 3D' },
      { id: 'explore-solidos', label: 'Inspecionar 2 sólidos e testar Raio-X ou Abrir Faces' },
      { id: 'quiz-solidos', label: 'Responder ao desafio dos sólidos geométricos' },
    ],
    quizQuestion: 'Quantas faces quadradas e quantos vértices tem um Cubo?',
    quizOptions: [
      '4 faces e 4 vértices',
      '6 faces quadradas e 8 vértices',
      '2 faces redondas e 0 vértices',
    ],
    correctOptionIndex: 1,
    quizExplanation:
      'O cubo é um poliedro com 6 faces quadradas iguais, 12 arestas e 8 vértices (pontas).',
  },
  {
    id: 'missao-matematica',
    title: 'Missão 8: Explorador de Frações e Números',
    subject: 'Matemática · Números e Frações',
    bnccCode: 'EF02MA04 / EF04MA09',
    targetUrl: 'https://matematica.escola/laboratorio',
    badgeName: 'Mestre dos Números',
    badgeIcon: 'calculator',
    starsReward: 45,
    description:
      'Experimente a Fábrica de Frações e o Material Dourado para entender partes de um inteiro e o valor de centenas, dezenas e unidades.',
    steps: [
      { id: 'visit-matematica', label: 'Acessar o laboratório MatLab Kids' },
      { id: 'practice-matematica', label: 'Praticar na Fábrica de Frações ou Material Dourado' },
      { id: 'quiz-matematica', label: 'Completar o desafio de frações' },
    ],
    quizQuestion: 'Se você dividir uma pizza em 4 fatias iguais e comer 2 fatias, que fração você comeu?',
    quizOptions: [
      '2/4 (que equivale à metade da pizza)',
      '4/2 (duas pizzas inteiras)',
      '1/4 (apenas uma fatia)',
    ],
    correctOptionIndex: 0,
    quizExplanation:
      '2 fatias de um total de 4 representam a fração 2/4, que é exatamente a metade (1/2) da pizza!',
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
  targetMissionId?: string;
}

export function findMissionByCodeOrId(raw: string): ComputingMission | null {
  const norm = normalizeText(raw).replace(/[^a-z0-9-]/g, '');
  if (!norm) return null;
  return (
    COMPUTING_MISSIONS.find(
      (m) =>
        normalizeText(m.id) === norm ||
        normalizeText(m.code) === norm ||
        `comp-${normalizeText(m.code)}` === norm
    ) ?? null
  );
}

export function extractMissionFromUrl(rawInput: string): ComputingMission | null {
  const trimmed = rawInput.trim();
  // Ex.: https://computacao.escola/trilhas?missao=comp-ef05co02 ou computacao.escola/missao/ef05co02 ou EF05CO02
  const direct = findMissionByCodeOrId(trimmed);
  if (direct) return direct;

  const queryMatch = trimmed.match(/[?&]missao=([^&#\s]+)/i);
  if (queryMatch?.[1]) {
    const byQuery = findMissionByCodeOrId(decodeURIComponent(queryMatch[1]));
    if (byQuery) return byQuery;
  }

  const pathMatch = trimmed.match(/computacao\.escola\/(?:missao|trilhas)\/([a-z0-9-]+)/i);
  if (pathMatch?.[1]) {
    const byPath = findMissionByCodeOrId(pathMatch[1]);
    if (byPath) return byPath;
  }

  return null;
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

  // 1.5 Verificar atalho direto para uma missão de computação (código BNCC ou URL computacao.escola/missao/...)
  const directMission = extractMissionFromUrl(trimmed);
  if (directMission) {
    return {
      siteId: 'trilhas-computacao',
      url: `https://computacao.escola/trilhas?missao=${directMission.id}`,
      title: `${directMission.code} · ${directMission.title}`,
      targetMissionId: directMission.id,
    };
  }

  // 2. Verificar se corresponde diretamente a um site educativo permitido
  const directSite = EDUCATIONAL_SITES.find((site) => {
    const cleanSiteUrl = normalizeText(site.url.replace('https://', ''));
    const cleanInput = normalized.replace(/^https?:\/\//, '').replace(/\/$/, '').split('?')[0];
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
  const cleanedQuery = trimmed === 'busca://vazia' ? '' : trimmed;
  return {
    siteId: 'busca-resultados',
    url: `https://busca.escola/pesquisa?q=${encodeURIComponent(cleanedQuery)}`,
    title: cleanedQuery ? `Busca: ${cleanedQuery}` : 'Busca Segura Escolar',
    searchQuery: cleanedQuery,
  };
}

const PT_STOPWORDS = new Set(['de', 'da', 'do', 'dos', 'das', 'e', 'o', 'a', 'os', 'as', 'em', 'para', 'com', 'no', 'na']);

export const SEARCH_SUGGESTIONS = [
  'Sistema solar',
  'Frações',
  'Estúdio SVG',
  'Cine Kids IA',
  'Missões de computação',
  'Ciclo da água',
  'Sólidos 3D',
  'Globo terrestre',
];

export function searchEducationalSites(query: string, allowedDomains: string[]): EducationalSite[] {
  const norm = normalizeText(query);
  if (!norm) return [];

  const rawTokens = norm.split(/\s+/).filter(Boolean);
  const meaningfulTokens = rawTokens.filter((t) => !PT_STOPWORDS.has(t));
  const terms = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

  const allowedSites = EDUCATIONAL_SITES.filter((site) => allowedDomains.includes(site.domain));

  const scored = allowedSites.map((site) => {
    const normTitle = normalizeText(site.title);
    const normShort = normalizeText(site.shortTitle);
    const normSubject = normalizeText(site.subject);
    const normSummary = normalizeText(site.summary);
    const normKeywords = site.keywords.map((k) => normalizeText(k));

    let score = 0;
    let strongMatch = false;

    // 1. Prioridade máxima: correspondência da frase inteira no título ou título curto
    if (normTitle.includes(norm) || normShort.includes(norm)) {
      score += 120;
      strongMatch = true;
    }

    // 2. Palavra-chave exata com a frase pesquisada
    if (normKeywords.some((k) => k === norm)) {
      score += 90;
      strongMatch = true;
    }

    // 3. Frase inteira na categoria/disciplina ou resumo
    if (normSubject.includes(norm)) {
      score += 55;
      strongMatch = true;
    } else if (normSummary.includes(norm)) {
      score += 25;
    }

    // 4. Correspondência de termos relevantes
    let matchedCoreTerms = 0;
    let matchedSummaryOnly = 0;

    for (const term of terms) {
      const inTitle = normTitle.includes(term) || normShort.includes(term);
      const exactKw = normKeywords.some((k) => k === term || k.split(/\s+/).includes(term));
      const inSubject = normSubject.includes(term);
      const inSummary = normSummary.includes(term);

      if (inTitle) {
        score += 30;
        matchedCoreTerms += 1;
      } else if (exactKw) {
        score += 22;
        matchedCoreTerms += 1;
      } else if (inSubject) {
        score += 14;
        matchedCoreTerms += 1;
      } else if (inSummary) {
        score += 4;
        matchedSummaryOnly += 1;
      }
    }

    const allTermsMatched = matchedCoreTerms === terms.length && terms.length > 0;
    if (allTermsMatched) {
      score += 40;
      strongMatch = true;
    }

    return { site, score, strongMatch, allTermsMatched, matchedCoreTerms, matchedSummaryOnly };
  });

  const hasStrongMatch = scored.some((item) => item.strongMatch);

  const filtered = scored
    .filter((item) => {
      if (item.score <= 0) return false;
      // Quando há correspondência forte (ex.: "sistema solar" no título/keyword), evita resultados tangenciais
      if (hasStrongMatch && terms.length >= 2) {
        return item.strongMatch || item.allTermsMatched;
      }
      if (hasStrongMatch && terms.length === 1) {
        return item.matchedCoreTerms > 0;
      }
      return item.matchedCoreTerms > 0 || item.matchedSummaryOnly > 0;
    })
    .sort((a, b) => b.score - a.score);

  return filtered.map((item) => item.site);
}

export interface ComputingSearchResult {
  inYear: ComputingMission[];
  otherYears: ComputingMission[];
}

export function searchComputingMissions(
  query: string,
  selectedYear: SchoolYear | null,
  includeAllYears = false
): ComputingSearchResult {
  const norm = normalizeText(query);
  if (!norm) return { inYear: [], otherYears: [] };

  const rawTokens = norm.split(/\s+/).filter(Boolean);
  const meaningfulTokens = rawTokens.filter((t) => !PT_STOPWORDS.has(t));
  const terms = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

  const matches = COMPUTING_MISSIONS.filter((mission) => {
    const haystack = normalizeText(
      [
        mission.code,
        mission.stageSkill,
        mission.title,
        mission.objectiveSimple,
        mission.learningAction,
        mission.guidedExample.heading,
        mission.guidedExample.summary,
        mission.interactiveTask.prompt,
      ].join(' ')
    );

    if (haystack.includes(norm)) return true;
    return terms.every((term) => haystack.includes(term));
  });

  if (includeAllYears || selectedYear === null) {
    return { inYear: matches, otherYears: [] };
  }

  return {
    inYear: matches.filter((m) => m.year === selectedYear),
    otherYears: matches.filter((m) => m.year !== selectedYear),
  };
}

