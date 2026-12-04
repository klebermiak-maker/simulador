import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  Calculator,
  Compass,
  Droplets,
  ExternalLink,
  Globe,
  Leaf,
  Lock,
  Mountain,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trees,
} from 'lucide-react';
import { EDUCATIONAL_SITES, searchEducationalSites } from '../../data/safeFilter';
import { BlockedDetails, SiteId } from '../../types/browser';
import { MathLabInteractive } from '../math/MathLabInteractive';
import { ContinentKey, EarthGlobe3D } from '../three/EarthGlobe3D';
import { GeographyLandforms3D, LandformFocus } from '../three/GeographyLandforms3D';
import { GeometrySolids3D, SolidKey } from '../three/GeometrySolids3D';
import { PlantLab3D } from '../three/PlantLab3D';
import { PlanetKey, SolarSystem3D } from '../three/SolarSystem3D';
import { WaterCycle3D } from '../three/WaterCycle3D';
import { ExperienceViewportShell } from './ExperienceViewportShell';

interface BrowserViewportContentProps {
  siteId: SiteId;
  searchQuery?: string;
  blockedDetails?: BlockedDetails;
  allowedDomains: string[];
  onNavigate: (input: string) => void;
  onGoBack: () => void;
  canGoBack: boolean;
  onCompleteStep: (stepId: string) => void;
}

const BIOME_CARDS = [
  {
    id: 'amazonia',
    name: 'Amazônia',
    region: 'Norte do Brasil',
    animals: 'Arara-azul, onça-pintada, boto-cor-de-rosa',
    plant: 'Castanheira e vitória-régia',
    fact: 'É a maior floresta tropical do planeta e ajuda a formar chuvas para grande parte do Brasil.',
  },
  {
    id: 'cerrado',
    name: 'Cerrado',
    region: 'Centro-Oeste e partes do Sudeste',
    animals: 'Lobo-guará, tatu-canastra, tucano-toco',
    plant: 'Ipê-amarelo e pequi',
    fact: 'Suas árvores têm raízes muito profundas para buscar água no solo durante a estação seca.',
  },
  {
    id: 'pantanal',
    name: 'Pantanal',
    region: 'Mato Grosso e Mato Grosso do Sul',
    animals: 'Capivara, tuiuiú, jacaré-do-pantanal',
    plant: 'Aguapé e palmeira carandá',
    fact: 'É a maior área alagável de água doce do mundo, alternando épocas de cheia e seca.',
  },
  {
    id: 'mata-atlantica',
    name: 'Mata Atlântica',
    region: 'Litoral brasileiro',
    animals: 'Mico-leão-dourado, preguiça, sabiá-laranjeira',
    plant: 'Pau-brasil e bromélias',
    fact: 'Abriga milhares de espécies de plantas e animais que só existem nesse bioma.',
  },
];

export const BrowserViewportContent: React.FC<BrowserViewportContentProps> = ({
  siteId,
  searchQuery,
  blockedDetails,
  allowedDomains,
  onNavigate,
  onGoBack,
  canGoBack,
  onCompleteStep,
}) => {
  const [homeQuery, setHomeQuery] = useState('');
  const [inspectedPlanets, setInspectedPlanets] = useState<PlanetKey[]>([]);
  const [exploredLandforms, setExploredLandforms] = useState<LandformFocus[]>([]);
  const [inspectedContinents, setInspectedContinents] = useState<ContinentKey[]>(['brasil']);
  const [inspectedSolids, setInspectedSolids] = useState<SolidKey[]>(['cubo']);
  const [usedSolidTool, setUsedSolidTool] = useState<boolean>(false);
  const [selectedBiome, setSelectedBiome] = useState(BIOME_CARDS[0].id);
  const [safetyChoices, setSafetyChoices] = useState<Record<string, 'safe' | 'trap'>>({});

  const handleHomeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeQuery.trim()) return;
    onNavigate(homeQuery);
  };

  // 1. NOVA GUIA SEGURA
  if (siteId === 'nova-guia') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
        {/* Hero SafeSearch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Busca Segura Ativada · Ensino Fundamental 1</span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              O que você quer descobrir hoje?
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              Pesquise temas de ciências, geografia e matemática, acesse laboratórios em 3D e complete missões com navegação protegida pela escola.
            </p>

            <form onSubmit={handleHomeSearch} className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={homeQuery}
                  onChange={(e) => setHomeQuery(e.target.value)}
                  placeholder="Ex: frações, sólidos 3d, vulcão, globo, sistema solar..."
                  aria-label="Pesquisar na Busca Segura"
                  className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-white text-sm sm:text-base text-slate-900 shadow-xs focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Buscar Seguro
              </button>
            </form>

            {/* Sugestões rápidas */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Experimente:</span>
              {['frações', 'sólidos 3d', 'vulcão e relevo', 'globo 3d', 'sistema solar'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onNavigate(term)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('ganhe-premios-gratis.xyz')}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Testar bloqueio de link suspeito
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 min-h-[210px] flex items-center justify-center">
            <img
              src="/src/assets/images/science_lab_banner_1796381663535.jpg"
              alt="Mesa de ciências escolar com telescópio, globo terrestre e planta em vaso"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Portais Educativos Verificados */}
        <section>
          <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-2.5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Portais Educativos da Escola
            </h2>
            <span className="text-xs text-slate-500">
              {EDUCATIONAL_SITES.filter((s) => allowedDomains.includes(s.domain)).length} portais liberados
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EDUCATIONAL_SITES.map((site) => {
              const Icon =
                site.id === 'sistema-solar'
                  ? Compass
                  : site.id === 'ciclo-agua'
                    ? Droplets
                    : site.id === 'planta-3d'
                      ? Leaf
                      : site.id === 'relevo-3d'
                        ? Mountain
                        : site.id === 'globo-3d'
                          ? Globe
                          : site.id === 'solidos-3d'
                            ? Boxes
                            : site.id === 'matematica-lab'
                              ? Calculator
                              : site.id === 'biomas-brasil'
                                ? Trees
                                : ShieldCheck;

              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => onNavigate(site.url)}
                  className="group text-left rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between min-h-[138px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500">{site.subject}</span>
                      <Icon className="w-5 h-5 shrink-0" style={{ color: site.accentColor }} />
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {site.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {site.summary}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                    <span className="truncate">{site.domain}</span>
                    <span className="text-blue-700 font-sans font-semibold shrink-0">
                      {site.is3D ? 'Abrir em 3D' : 'Acessar'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // 2. PÁGINA BLOQUEADA PELO ESCUDO CHROME KIDS
  if (siteId === 'bloqueado' && blockedDetails) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm text-center">
          <div className="w-28 h-28 mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
            <img
              src="/src/assets/images/shield_mascot_emblem_1796381662491.jpg"
              alt="Escudo protetor do Chrome Kids Escola"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
            <ShieldAlert className="w-4 h-4" />
            <span>Acesso Protegido pelo Escudo Escolar</span>
          </div>

          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {blockedDetails.reasonTitle}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed max-w-lg mx-auto">
            {blockedDetails.reasonDescription}
          </p>

          <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-left">
            <p className="text-xs font-bold text-blue-900">Dica do Detetive Digital</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {blockedDetails.safetyTip}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar à Página Anterior
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('chrome://nova-guia')}
              className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              Ir para a Busca Segura
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. RESULTADOS DA BUSCA SEGURA
  if (siteId === 'busca-resultados') {
    const results = searchEducationalSites(searchQuery || '', allowedDomains);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Busca Segura Ativa · Apenas sites verificados para crianças</span>
            </p>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
              Resultados para “{searchQuery}”
            </h1>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
          </span>
        </div>

        {results.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-center">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Não encontramos esse tema nos portais escolares
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Tente pesquisar por <strong>matemática</strong>, <strong>frações</strong>,{' '}
              <strong>sólidos 3d</strong>, <strong>relevo</strong>, <strong>globo</strong> ou{' '}
              <strong>sistema solar</strong>.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('chrome://nova-guia')}
              className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
            >
              Ver Todos os Portais
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {results.map((site) => (
              <div
                key={site.id}
                className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{site.url}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans">{site.subject}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(site.url)}
                  className="mt-1 text-left font-display text-lg font-bold text-blue-700 hover:underline"
                >
                  {site.title}
                </button>
                <p className="mt-1 text-sm text-slate-600">{site.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 4. SITE EDUCATIVO 3D: SISTEMA SOLAR
  if (siteId === 'sistema-solar') {
    return (
      <ExperienceViewportShell
        subtitle="Planeta 3D · Astronomia para Fundamental 1"
        title="Observatório Espacial do Sistema Solar"
        darkSurface
        statusContent={
          <span>
            Planetas inspecionados:{' '}
            <span className="font-mono tabular-nums font-bold text-blue-600">
              {inspectedPlanets.length}/4
            </span>
          </span>
        }
      >
        <SolarSystem3D
          onInspectPlanet={(planetId) => {
            onCompleteStep('visit-solar');
            setInspectedPlanets((prev) => {
              const next = prev.includes(planetId) ? prev : [...prev, planetId];
              if (next.length >= 2) {
                onCompleteStep('inspect-planets');
              }
              return next;
            });
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 5. SITE EDUCATIVO 3D: CICLO DA ÁGUA
  if (siteId === 'ciclo-agua') {
    return (
      <ExperienceViewportShell
        subtitle="AquaMundo 3D · Ciências da Natureza"
        title="Simulador 3D do Ciclo da Água"
        statusContent={<span>Ajuste o Calor do Sol para gerar nuvens e chuva</span>}
      >
        <WaterCycle3D
          onInteractStage={(stage, heat) => {
            onCompleteStep('visit-water');
            if (stage === 'precipitacao' || heat >= 75 || heat <= 45) {
              onCompleteStep('test-heat');
            }
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 6. SITE EDUCATIVO 3D: PLANTA VIVA E FOTOSSÍNTESE
  if (siteId === 'planta-3d') {
    return (
      <ExperienceViewportShell
        subtitle="BioJardim 3D · Seres Vivos"
        title="Laboratório da Planta Viva e Fotossíntese"
        statusContent={<span>Combine Luz Solar e Água para ativar o oxigênio</span>}
      >
        <PlantLab3D
          onBalanceCare={(sun, water) => {
            onCompleteStep('visit-plant');
            if (sun >= 60 && water >= 60) {
              onCompleteStep('grow-plant');
            }
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 6B. SITE EDUCATIVO 3D: GEOGRAFIA — RELEVO E VULCÃO
  if (siteId === 'relevo-3d') {
    return (
      <ExperienceViewportShell
        subtitle="GeoRelevo 3D · Geografia & Ciências da Terra"
        title="Maquete 3D de Relevo, Vulcão e Planalto"
        statusContent={
          <span>
            Regiões exploradas:{' '}
            <span className="font-mono tabular-nums font-bold text-orange-700">
              {exploredLandforms.length}/3
            </span>
          </span>
        }
      >
        <GeographyLandforms3D
          onExploreLandform={(focus, erupting) => {
            onCompleteStep('visit-relevo');
            if (focus !== 'paisagem') {
              setExploredLandforms((prev) => {
                const next = prev.includes(focus) ? prev : [...prev, focus];
                if (next.length >= 2 || erupting) {
                  onCompleteStep('explore-relevo');
                }
                return next;
              });
            } else if (erupting) {
              onCompleteStep('explore-relevo');
            }
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 6C. SITE EDUCATIVO 3D: GEOGRAFIA & CIÊNCIAS — GLOBO TERRESTRE (DIA, NOITE E CONTINENTES)
  if (siteId === 'globo-3d') {
    return (
      <ExperienceViewportShell
        subtitle="Globo Terrestre 3D · Geografia & Astronomia"
        title="Globo Interativo: Continentes, Dia e Noite"
        darkSurface
        statusContent={
          <span>
            Continentes visitados:{' '}
            <span className="font-mono tabular-nums font-bold text-sky-600">
              {inspectedContinents.length}/5
            </span>
          </span>
        }
      >
        <EarthGlobe3D
          onInspectGlobe={(continent, hour) => {
            onCompleteStep('visit-globo');
            setInspectedContinents((prev) => {
              const next = prev.includes(continent) ? prev : [...prev, continent];
              if (next.length >= 2 || Math.abs(hour - 12) >= 3) {
                onCompleteStep('explore-globo');
              }
              return next;
            });
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 6D. SITE EDUCATIVO 3D: MATEMÁTICA — SÓLIDOS GEOMÉTRICOS 3D
  if (siteId === 'solidos-3d') {
    return (
      <ExperienceViewportShell
        subtitle="GeoFormas 3D · Matemática e Geometria Espacial"
        title="Laboratório 3D de Sólidos Geométricos"
        statusContent={
          <span>
            Sólidos inspecionados:{' '}
            <span className="font-mono tabular-nums font-bold text-indigo-700">
              {inspectedSolids.length}/5
            </span>
          </span>
        }
      >
        <GeometrySolids3D
          onExploreSolid={(solidId, usedTool) => {
            onCompleteStep('visit-solidos');
            const nextToolUsed = usedSolidTool || usedTool;
            if (usedTool && !usedSolidTool) {
              setUsedSolidTool(true);
            }
            setInspectedSolids((prev) => {
              const next = prev.includes(solidId) ? prev : [...prev, solidId];
              if (next.length >= 2 && nextToolUsed) {
                onCompleteStep('explore-solidos');
              } else if (next.length >= 3) {
                onCompleteStep('explore-solidos');
              }
              return next;
            });
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 6E. SITE EDUCATIVO: MATEMÁTICA — FRAÇÕES E MATERIAL DOURADO
  if (siteId === 'matematica-lab') {
    return (
      <ExperienceViewportShell
        subtitle="MatLab Kids · Matemática para Ensino Fundamental 1"
        title="Laboratório de Frações e Material Dourado"
        scrollableContent
        statusContent={<span>Experimente frações e o sistema decimal Base 10</span>}
      >
        <MathLabInteractive
          onCompletePractice={() => {
            onCompleteStep('visit-matematica');
            onCompleteStep('practice-matematica');
          }}
        />
      </ExperienceViewportShell>
    );
  }

  // 7. ENCICLOPÉDIA KIDS: BIOMAS DO BRASIL
  if (siteId === 'biomas-brasil') {
    const activeBiome = BIOME_CARDS.find((b) => b.id === selectedBiome) || BIOME_CARDS[0];

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-amber-50 min-h-[220px]">
            <img
              src="/src/assets/images/biomes_encyclopedia_hero_1796381663486.jpg"
              alt="Ilustração educativa de tucano, ipê amarelo e capivara em biomas brasileiros"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-amber-700">
              Enciclopédia Kids · Geografia & Ciências
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Biomas do Brasil
            </h1>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              O Brasil tem grandes regiões naturais com animais, plantas e climas diferentes. Toque nos biomas abaixo para explorar!
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {BIOME_CARDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBiome(b.id)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedBiome === b.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="font-display text-xl font-bold text-slate-900">{activeBiome.name}</h2>
            <span className="text-xs text-slate-500">{activeBiome.region}</span>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <p className="text-xs font-bold text-slate-500">Animais típicos</p>
              <p className="mt-1 text-slate-900 font-medium">{activeBiome.animals}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <p className="text-xs font-bold text-slate-500">Plantas destaque</p>
              <p className="mt-1 text-slate-900 font-medium">{activeBiome.plant}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <p className="text-xs font-bold text-slate-500">Curiosidade</p>
              <p className="mt-1 text-slate-900">{activeBiome.fact}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. LABORATÓRIO DE SEGURANÇA DIGITAL (DETETIVE DIGITAL)
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-6">
      <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="w-20 h-20 rounded-xl overflow-hidden border border-teal-200 bg-white shrink-0">
          <img
            src="/src/assets/images/shield_mascot_emblem_1796381662491.jpg"
            alt="Emblema do Laboratório de Segurança Digital"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="text-xs font-semibold text-teal-800">Cidadania Digital · Ensino Fundamental 1</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Laboratório do Detetive Digital
          </h1>
          <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
            Treine seu olhar para descobrir quais links são seguros e veja o Escudo Chrome Kids bloquear armadilhas de verdade!
          </p>
        </div>
      </div>

      {/* 3 Regras de Ouro */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="font-display font-bold text-sm text-slate-900">1. Confira o cadeado</p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Sites escolares têm endereço conhecido (<span className="font-mono">.escola</span>) e conexão segura.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="font-display font-bold text-sm text-slate-900">2. Segredo nos dados</p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Nunca digite seu nome completo, endereço, escola ou senha em sites estranhos.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="font-display font-bold text-sm text-slate-900">3. Desconfie de prêmios</p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Mensagens dizendo que você ganhou celulares ou moedas grátis são armadilhas.
          </p>
        </div>
      </div>

      {/* Simulação de Links Seguros vs Armadilhas */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Desafio Prático: Qual link é seguro e qual deve ser bloqueado?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            {
              id: 'safe-1',
              label: 'Observatório do Sistema Solar',
              url: 'https://ciencias.escola/sistema-solar',
              isTrap: false,
            },
            {
              id: 'trap-1',
              label: 'Clique aqui e ganhe prêmio grátis agora!',
              url: 'http://ganhe-premios-gratis.xyz/sorteio',
              isTrap: true,
            },
            {
              id: 'safe-2',
              label: 'Enciclopédia dos Biomas do Brasil',
              url: 'https://enciclopedia.escola/biomas',
              isTrap: false,
            },
            {
              id: 'trap-2',
              label: 'Baixar jogo secreto super rápido (download.exe)',
              url: 'http://arquivo-suspeito.net/download.exe',
              isTrap: true,
            },
          ].map((item) => {
            const marked = safetyChoices[item.id];
            return (
              <div key={item.id} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-slate-500 break-all">{item.url}</p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">{item.label}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSafetyChoices((prev) => ({
                        ...prev,
                        [item.id]: item.isTrap ? 'trap' : 'safe',
                      }));
                      if (item.isTrap) {
                        onCompleteStep('trigger-shield');
                      }
                      onNavigate(item.url);
                    }}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Testar no Navegador
                  </button>

                  {marked && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      {item.isTrap ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          Armadilha identificada
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          Site seguro
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
