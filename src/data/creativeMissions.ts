export interface CreativeMissionDefinition {
  id: string;
  tag: string;
  title: string;
  description: string;
  bnccCode: string;
  targetUrl: 'https://estudio-svg.kids' | 'https://cine-kids.edu';
  starsReward: number;
  badgeName: string;
  tool: 'estudio-svg' | 'cine-kids';
}

export const CREATIVE_MISSIONS: CreativeMissionDefinition[] = [
  {
    id: 'creative-svg-ciclo',
    tag: 'Estúdio SVG · Ciências',
    title: 'Ciclo da Água em Camadas',
    description:
      'Monte o Ciclo da Água colocando as nuvens acima do rio e pinte o Sol de amarelo.',
    bnccCode: 'EF15CO01 / EF02CI04',
    targetUrl: 'https://estudio-svg.kids',
    starsReward: 35,
    badgeName: 'Ilustrador da Água',
    tool: 'estudio-svg',
  },
  {
    id: 'creative-svg-robo',
    tag: 'Estúdio SVG · Pensamento Computacional',
    title: 'Camadas do Robô Explorador',
    description:
      'Use a ferramenta de camadas para montar o Robô Explorador na ordem correta (corpo, cabeça, braços).',
    bnccCode: 'EF15CO04 / EF02CO01',
    targetUrl: 'https://estudio-svg.kids',
    starsReward: 35,
    badgeName: 'Engenheiro de Camadas',
    tool: 'estudio-svg',
  },
  {
    id: 'creative-cine-espaco',
    tag: 'Cine Kids IA · Escrita',
    title: 'Roteirista do Espaço',
    description:
      'Crie uma cena sobre o espaço usando pelo menos 3 detalhes diferentes no seu comando.',
    bnccCode: 'EF15CO08 / EF03CO08',
    targetUrl: 'https://cine-kids.edu',
    starsReward: 40,
    badgeName: 'Diretor Espacial',
    tool: 'cine-kids',
  },
  {
    id: 'creative-cine-detetive',
    tag: 'Cine Kids IA · Cultura Digital',
    title: 'Detetive Digital da IA',
    description:
      'Gere uma animação criativa e complete o desafio do Detetive Digital sobre vídeos feitos por IA.',
    bnccCode: 'EF15CO09 / EF04CO08',
    targetUrl: 'https://cine-kids.edu',
    starsReward: 40,
    badgeName: 'Detetive de Mídias IA',
    tool: 'cine-kids',
  },
];
