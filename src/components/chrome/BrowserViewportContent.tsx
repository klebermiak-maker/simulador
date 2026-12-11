import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  Calculator,
  CheckCircle2,
  Clapperboard,
  Compass,
  Cpu,
  Droplets,
  ExternalLink,
  Globe,
  Layers,
  Leaf,
  Lock,
  Mountain,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trees,
} from 'lucide-react';
import { COMPUTING_MISSIONS, getMissionsByYear } from '../../data/computingCurriculum';
import { CREATIVE_MISSIONS } from '../../data/creativeMissions';
import {
  EDUCATIONAL_SITES,
  SEARCH_SUGGESTIONS,
  searchComputingMissions,
  searchEducationalSites,
} from '../../data/safeFilter';
import {
  BlockedDetails,
  ComputingMission,
  MissionDefinition,
  SchoolYear,
  SiteId,
} from '../../types/browser';
import { CineKidsStudio } from '../cine/CineKidsStudio';
import { ComputingTrackHub } from '../computing/ComputingTrackHub';
import { MathLabInteractive } from '../math/MathLabInteractive';
import { SvgStudioLab } from '../studio/SvgStudioLab';
import { ContinentKey, EarthGlobe3D } from '../three/EarthGlobe3D';
import { GeographyLandforms3D, LandformFocus } from '../three/GeographyLandforms3D';
import { GeometrySolids3D, SolidKey } from '../three/GeometrySolids3D';
import { PlantLab3D } from '../three/PlantLab3D';
import { PlanetKey, SolarSystem3D } from '../three/SolarSystem3D';
import { WaterCycle3D } from '../three/WaterCycle3D';
import {
  EarthGlobe2D,
  GeographyLandforms2D,
  GeometrySolids2D,
  PlantLab2D,
  SolarSystem2D,
  WaterCycle2D,
} from '../twoD/Labs2DFallback';
import { ExperienceViewportShell } from './ExperienceViewportShell';

interface BrowserViewportContentProps {
  siteId: SiteId;
  searchQuery?: string;
  blockedDetails?: BlockedDetails;
  allowedDomains: string[];
  muted: boolean;
  selectedYear: SchoolYear;
  teacherCatalogMode: boolean;
  requestedMissionId: string | null;
  requestedRedo: boolean;
  onClearRequestedMission: () => void;
  crossYearNotice: string | null;
  onDismissCrossYearNotice: () => void;
  onChangeSchoolYear: () => void;
  onOpenComputingMission: (missionId: string, redo?: boolean) => void;
  starsByYear: Record<SchoolYear, number>;
  onNavigate: (input: string) => void;
  onGoBack: () => void;
  canGoBack: boolean;
  onCompleteStep: (stepId: string) => void;
  onCompleteClassicMission: (mission: MissionDefinition) => void;
  completedClassicMissionIds: string[];
  completedComputingIds: string[];
  startedComputingIds: string[];
  computingActivityDoneIds: string[];
  completedCreativeIds: string[];
  onStartComputingMission: (missionId: string) => void;
  onCompleteComputingActivity: (missionId: string) => void;
  onCompleteComputingMission: (mission: ComputingMission) => void;
  onCelebrateYearComplete?: (year: SchoolYear) => void;
  onCompleteCreativeMission: (missionId: string) => void;
  onTriggerConfetti: (title: string, message: string) => void;
}

export const BIOME_CARDS = [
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
    id: 'caatinga',
    name: 'Caatinga',
    region: 'Nordeste do Brasil',
    animals: 'Asa-branca, tatu-bola, ararinha-azul',
    plant: 'Mandacaru, juazeiro e xique-xique',
    fact: 'É um bioma exclusivamente brasileiro, adaptado ao clima semiárido com plantas que guardam água.',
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
  {
    id: 'pampa',
    name: 'Pampa',
    region: 'Sul do Brasil (Rio Grande do Sul)',
    animals: 'Quero-quero, graxaim-do-campo, veado-campeiro',
    plant: 'Gramíneas nativas, figueiras e capões de mata',
    fact: 'Também chamado de Campos Sulinos, é marcado por vastas coxilhas verdes e grande diversidade de aves.',
  },
];

export const BrowserViewportContent: React.FC<BrowserViewportContentProps> = ({
  siteId,
  searchQuery,
  blockedDetails,
  allowedDomains,
  muted,
  selectedYear,
  teacherCatalogMode,
  requestedMissionId,
  requestedRedo,
  onClearRequestedMission,
  crossYearNotice,
  onDismissCrossYearNotice,
  onChangeSchoolYear,
  onOpenComputingMission,
  starsByYear,
  onNavigate,
  onGoBack,
  canGoBack,
  onCompleteStep,
  onCompleteClassicMission,
  completedClassicMissionIds,
  completedComputingIds,
  startedComputingIds,
  computingActivityDoneIds,
  completedCreativeIds,
  onStartComputingMission,
  onCompleteComputingActivity,
  onCompleteComputingMission,
  onCelebrateYearComplete,
  onCompleteCreativeMission,
  onTriggerConfetti,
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
    if (!homeQuery.trim()) {
      onNavigate('busca://vazia');
      return;
    }
    onNavigate(homeQuery);
  };

  // 0. TRILHAS DE COMPUTAÇÃO (FILTRADA POR ANO NO MODO ALUNO; COMPLETA NO MODO PROFESSOR)
  if (siteId === 'trilhas-computacao') {
    return (
      <ComputingTrackHub
        selectedYear={selectedYear}
        teacherCatalogMode={teacherCatalogMode}
        requestedMissionId={requestedMissionId}
        requestedRedo={requestedRedo}
        onClearRequestedMission={onClearRequestedMission}
        crossYearNotice={crossYearNotice}
        onDismissCrossYearNotice={onDismissCrossYearNotice}
        onChangeSchoolYear={onChangeSchoolYear}
        completedComputingIds={completedComputingIds}
        startedComputingIds={startedComputingIds}
        activityDoneIds={computingActivityDoneIds}
        completedCreativeIds={completedCreativeIds}
        starsByYear={starsByYear}
        onStartMission={onStartComputingMission}
        onCompleteActivity={onCompleteComputingActivity}
        onCompleteMission={onCompleteComputingMission}
        onCelebrateYearComplete={onCelebrateYearComplete}
        onBackHome={() => onNavigate('chrome://nova-guia')}
        onNavigateUrl={onNavigate}
      />
    );
  }

  // 0B. NOVA ABA: ESTÚDIO SVG (URL simulada: estudio-svg.kids)
  if (siteId === 'estudio-svg') {
    return (
      <SvgStudioLab
        muted={muted}
        completedCreativeIds={completedCreativeIds}
        onCompleteCreativeMission={onCompleteCreativeMission}
        onTriggerConfetti={onTriggerConfetti}
      />
    );
  }

  // 0C. NOVA ABA: CINE KIDS IA (URL simulada: cine-kids.edu)
  if (siteId === 'cine-kids') {
    return (
      <CineKidsStudio
        muted={muted}
        completedCreativeIds={completedCreativeIds}
        onCompleteCreativeMission={onCompleteCreativeMission}
      />
    );
  }

  // 1. NOVA GUIA SEGURA (concentrada nos desafios do ano escolhido no Modo Aluno; completa no Modo Professor)
  if (siteId === 'nova-guia') {
    if (!teacherCatalogMode) {
      const studentYearMissions = getMissionsByYear(selectedYear);
      const studentYearCompleted = studentYearMissions.filter((m) =>
        completedComputingIds.includes(m.id)
      ).length;

      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-blue-700">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Busca Segura · Desafios do {selectedYear}º ano</span>
              </span>
              <span className="font-mono tabular-nums font-bold text-emerald-700">
                {studentYearCompleted} de {studentYearMissions.length} desafios concluídos
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Desafios do {selectedYear}º ano
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pesquise uma missão do {selectedYear}º ano abaixo ou volte diretamente para a sua trilha de atividades.
            </p>

            <form onSubmit={handleHomeSearch} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={homeQuery}
                  onChange={(e) => setHomeQuery(e.target.value)}
                  placeholder={`Buscar nos Desafios do ${selectedYear}º ano...`}
                  aria-label={`Pesquisar nos desafios do ${selectedYear}º ano`}
                  className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 shadow-xs focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] px-6 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Buscar Seguro
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('https://computacao.escola/trilhas')}
                className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors"
              >
                <Cpu className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Abrir Desafios do {selectedYear}º ano</span>
              </button>
              <button
                type="button"
                onClick={onChangeSchoolYear}
                className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-300 bg-blue-50 text-blue-900 text-sm font-bold hover:bg-blue-100 transition-colors"
              >
                <span>Trocar ano escolar</span>
              </button>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Atalhos rápidos das suas {studentYearMissions.length} missões ({selectedYear}º ano)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {studentYearMissions.map((m) => {
                const done = completedComputingIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenComputingMission(m.id, false)}
                    className={`min-h-[68px] text-left rounded-xl border p-3.5 transition-colors flex items-center justify-between gap-3 ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'
                        : 'border-slate-200 bg-slate-50/60 hover:border-blue-400 hover:bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-[11px] font-mono font-bold text-slate-600">{m.code}</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">{m.title}</p>
                    </div>
                    <span className={`text-xs font-bold shrink-0 ${done ? 'text-emerald-700' : 'text-blue-700'}`}>
                      {done ? '✓ Feita' : 'Abrir →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      );
    }

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
        {/* Hero SafeSearch (Modo Professor / Catálogo Completo) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Busca Segura Ativada · Catálogo Completo (Modo Professor)</span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              O que você quer descobrir hoje?
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              Pesquise temas de ciências, geografia, matemática e computação, acesse laboratórios interativos e oficinas criativas sem precisar de login.
            </p>

            {/* Botões principais: Missões de Computação + Estúdio SVG + Cine Kids IA */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('https://computacao.escola/trilhas')}
                className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 transition-colors shadow-xs whitespace-nowrap"
              >
                <Cpu className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Missões de Computação</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('https://estudio-svg.kids')}
                className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors shadow-xs whitespace-nowrap"
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>🎨 Estúdio SVG</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('https://cine-kids.edu')}
                className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors shadow-xs whitespace-nowrap"
              >
                <Clapperboard className="w-4 h-4 shrink-0" />
                <span>🎬 Cine Kids IA</span>
              </button>
            </div>

            <form onSubmit={handleHomeSearch} className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={homeQuery}
                  onChange={(e) => setHomeQuery(e.target.value)}
                  placeholder="Ex: sistema solar, frações, estúdio svg, cine kids..."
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
              {['Sistema solar', 'Frações', 'Estúdio SVG', 'Cine Kids IA', 'Missões de computação'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onNavigate(term)}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onNavigate('ganhe-premios-gratis.xyz')}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Testar bloqueio (simulação educativa)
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

        {/* Painel de Missões de Computação na Página Inicial (com barra de progresso + 4 novas missões) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Missões de Computação · Oficinas Criativas & BNCC
              </h2>
              <p className="text-xs text-slate-600">
                Complete as novas missões do Estúdio SVG e do Cine Kids IA ou avance nas 41 missões do 1º ao 5º ano.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono tabular-nums font-bold text-emerald-700">
                {completedComputingIds.length + completedCreativeIds.length} de{' '}
                {COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length} concluídas
              </span>
            </div>
          </div>

          {/* Barra de Progresso Geral de Computação salva no localStorage */}
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-500"
              style={{
                width: `${Math.round(
                  ((completedComputingIds.length + completedCreativeIds.length) /
                    (COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length)) *
                    100
                )}%`,
              }}
            />
          </div>

          {/* 4 Novas Missões do Estúdio SVG e Cine Kids IA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CREATIVE_MISSIONS.map((cm) => {
              const done = completedCreativeIds.includes(cm.id);
              return (
                <button
                  key={cm.id}
                  type="button"
                  onClick={() => onNavigate(cm.targetUrl)}
                  className={`text-left rounded-xl border p-3.5 transition-all flex items-start justify-between gap-3 min-h-[82px] ${
                    done
                      ? 'border-emerald-300 bg-emerald-50/50 hover:border-emerald-400'
                      : 'border-slate-200 bg-slate-50/60 hover:border-blue-400 hover:bg-white'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className={cm.tool === 'estudio-svg' ? 'text-indigo-700' : 'text-rose-700'}>
                        [{cm.tag}]
                      </span>
                      <span className="font-mono text-slate-500">+{cm.starsReward}★</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                      {cm.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 mt-0.5 inline-flex items-center gap-1 text-xs font-bold ${
                      done ? 'text-emerald-700' : 'text-blue-700'
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Feita</span>
                      </>
                    ) : (
                      <span>Abrir →</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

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
                site.id === 'trilhas-computacao'
                  ? Cpu
                  : site.id === 'estudio-svg'
                    ? Layers
                    : site.id === 'cine-kids'
                      ? Clapperboard
                      : site.id === 'sistema-solar'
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
                      {site.is3D ? 'Abrir em 3D / 2D' : 'Acessar'}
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
            <span>Simulação educativa · Acesso Protegido pelo Escudo Escolar</span>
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

  // 3. RESULTADOS DA BUSCA SEGURA (com filtro rigoroso por ano escolar no Modo Aluno)
  if (siteId === 'busca-resultados') {
    const cleanedQuery = (searchQuery || '').trim();
    const missionSearch = searchComputingMissions(cleanedQuery, selectedYear, teacherCatalogMode);
    const siteResults = teacherCatalogMode
      ? searchEducationalSites(cleanedQuery, allowedDomains)
      : [];

    const totalVisibleResults = missionSearch.inYear.length + siteResults.length;
    const otherYearsList = Array.from(
      new Set(missionSearch.otherYears.map((m) => `${m.year}º ano`))
    ).sort();

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {teacherCatalogMode
                  ? 'Busca Segura Ativa · Catálogo Completo (Modo Professor)'
                  : `Busca Segura Ativa · Filtrada para Desafios do ${selectedYear}º ano`}
              </span>
            </p>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
              {cleanedQuery ? `Resultados para “${cleanedQuery}”` : 'Escolha um tema para pesquisar'}
            </h1>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {totalVisibleResults} {totalVisibleResults === 1 ? 'resultado' : 'resultados'}
          </span>
        </div>

        {/* Aviso quando o termo pesquisado pertence a outro ano escolar no Modo Aluno */}
        {!teacherCatalogMode && missionSearch.otherYears.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 space-y-3"
          >
            <h2 className="font-display text-base sm:text-lg font-bold text-amber-950">
              “{cleanedQuery}” faz parte de outro ano escolar ({otherYearsList.join(', ')})
            </h2>
            <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              Você está nos <strong>Desafios do {selectedYear}º ano</strong>. Para manter sua trilha organizada, exibimos aqui apenas as missões do {selectedYear}º ano.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('https://computacao.escola/trilhas')}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-bold hover:bg-blue-800"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar para Desafios do {selectedYear}º ano</span>
              </button>
              <button
                type="button"
                onClick={onChangeSchoolYear}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-300 bg-white text-amber-950 text-xs sm:text-sm font-bold hover:bg-amber-100"
              >
                Trocar ano escolar
              </button>
            </div>
          </div>
        )}

        {/* Missões encontradas no ano permitido */}
        {missionSearch.inYear.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-600">
              {teacherCatalogMode
                ? 'Missões de Computação (1º ao 5º ano)'
                : `Missões dos Desafios do ${selectedYear}º ano`}
            </h2>
            <div className="space-y-3">
              {missionSearch.inYear.map((mission) => {
                const done = completedComputingIds.includes(mission.id);
                return (
                  <div
                    key={mission.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 transition-colors flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                        <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{mission.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans font-semibold text-blue-800">{mission.year}º ano</span>
                        {done && (
                          <span className="font-sans font-bold text-emerald-700">· Concluída ✓</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenComputingMission(mission.id, false)}
                        className="text-left font-display text-lg font-bold text-blue-700 hover:underline"
                      >
                        {mission.title}
                      </button>
                      <p className="text-xs sm:text-sm text-slate-600">{mission.objectiveSimple}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenComputingMission(mission.id, false)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 shrink-0"
                    >
                      Abrir missão
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Sites educativos (exibidos no Modo Professor) */}
        {siteResults.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-slate-600">
              Portais, Oficinas e Laboratórios
            </h2>
            <div className="space-y-3">
              {siteResults.map((site) => (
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
          </section>
        )}

        {/* Nenhum resultado no ano atual */}
        {totalVisibleResults === 0 && missionSearch.otherYears.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {cleanedQuery
                ? `Não encontramos “${cleanedQuery}” ${teacherCatalogMode ? 'nos portais escolares' : `nos Desafios do ${selectedYear}º ano`}`
                : 'A busca está vazia — experimente uma das opções abaixo'}
            </h2>
            {teacherCatalogMode ? (
              <div className="flex flex-wrap gap-2">
                {SEARCH_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onNavigate(suggestion)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs sm:text-sm font-semibold text-blue-900 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {getMissionsByYear(selectedYear).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenComputingMission(m.id, false)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-blue-900 transition-colors"
                  >
                    {m.code}: {m.title}
                  </button>
                ))}
              </div>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate(teacherCatalogMode ? 'chrome://nova-guia' : 'https://computacao.escola/trilhas')
                }
                className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
              >
                {teacherCatalogMode ? 'Ver Todos os Portais' : `Voltar para Desafios do ${selectedYear}º ano`}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 4. SITE EDUCATIVO 3D/2D: SISTEMA SOLAR
  if (siteId === 'sistema-solar') {
    const handleInspectPlanet = (planetId: PlanetKey) => {
      onCompleteStep('visit-solar');
      setInspectedPlanets((prev) => {
        const next = prev.includes(planetId) ? prev : [...prev, planetId];
        if (next.length >= 2) {
          onCompleteStep('inspect-planets');
        }
        return next;
      });
    };

    return (
      <ExperienceViewportShell
        subtitle="Planeta 3D / 2D · Astronomia para Fundamental 1"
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
        fallback2D={<SolarSystem2D onInspectPlanet={handleInspectPlanet} />}
      >
        <SolarSystem3D onInspectPlanet={handleInspectPlanet} />
      </ExperienceViewportShell>
    );
  }

  // 5. SITE EDUCATIVO 3D/2D: CICLO DA ÁGUA
  if (siteId === 'ciclo-agua') {
    const handleWaterInteract = (
      stage: 'evaporacao' | 'condensacao' | 'precipitacao',
      heat: number
    ) => {
      onCompleteStep('visit-water');
      if (stage === 'precipitacao' || heat >= 75 || heat <= 45) {
        onCompleteStep('test-heat');
      }
    };

    return (
      <ExperienceViewportShell
        subtitle="AquaMundo 3D / 2D · Ciências da Natureza"
        title="Simulador do Ciclo da Água"
        statusContent={<span>Ajuste o Calor do Sol para gerar nuvens e chuva</span>}
        fallback2D={<WaterCycle2D onInteractStage={handleWaterInteract} />}
      >
        <WaterCycle3D onInteractStage={handleWaterInteract} />
      </ExperienceViewportShell>
    );
  }

  // 6. SITE EDUCATIVO 3D/2D: PLANTA VIVA E FOTOSSÍNTESE
  if (siteId === 'planta-3d') {
    const handlePlantCare = (sun: number, water: number) => {
      onCompleteStep('visit-plant');
      if (sun >= 60 && water >= 60) {
        onCompleteStep('grow-plant');
      }
    };

    return (
      <ExperienceViewportShell
        subtitle="BioJardim 3D / 2D · Seres Vivos"
        title="Laboratório da Planta Viva e Fotossíntese"
        statusContent={<span>Combine Luz Solar e Água para ativar o oxigênio</span>}
        fallback2D={<PlantLab2D onBalanceCare={handlePlantCare} />}
      >
        <PlantLab3D onBalanceCare={handlePlantCare} />
      </ExperienceViewportShell>
    );
  }

  // 6B. SITE EDUCATIVO 3D/2D: GEOGRAFIA — RELEVO E VULCÃO
  if (siteId === 'relevo-3d') {
    const handleExploreRelevo = (focus: LandformFocus, erupting: boolean) => {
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
    };

    return (
      <ExperienceViewportShell
        subtitle="GeoRelevo 3D / 2D · Geografia & Ciências da Terra"
        title="Maquete de Relevo, Vulcão e Planalto"
        statusContent={
          <span>
            Regiões exploradas:{' '}
            <span className="font-mono tabular-nums font-bold text-orange-700">
              {exploredLandforms.length}/3
            </span>
          </span>
        }
        fallback2D={<GeographyLandforms2D onExploreLandform={handleExploreRelevo} />}
      >
        <GeographyLandforms3D onExploreLandform={handleExploreRelevo} />
      </ExperienceViewportShell>
    );
  }

  // 6C. SITE EDUCATIVO 3D/2D: GLOBO TERRESTRE
  if (siteId === 'globo-3d') {
    const handleInspectGlobe = (continent: ContinentKey, hour: number) => {
      onCompleteStep('visit-globo');
      setInspectedContinents((prev) => {
        const next = prev.includes(continent) ? prev : [...prev, continent];
        if (next.length >= 2 || Math.abs(hour - 12) >= 3) {
          onCompleteStep('explore-globo');
        }
        return next;
      });
    };

    return (
      <ExperienceViewportShell
        subtitle="Globo Terrestre 3D / 2D · Geografia & Astronomia"
        title="Globo Interativo: Continentes, Dia e Noite"
        darkSurface
        statusContent={
          <span>
            Continentes visitados:{' '}
            <span className="font-mono tabular-nums font-bold text-sky-600">
              {inspectedContinents.length}/6
            </span>
          </span>
        }
        fallback2D={<EarthGlobe2D onInspectGlobe={handleInspectGlobe} />}
      >
        <EarthGlobe3D onInspectGlobe={handleInspectGlobe} />
      </ExperienceViewportShell>
    );
  }

  // 6D. SITE EDUCATIVO 3D/2D: SÓLIDOS GEOMÉTRICOS
  if (siteId === 'solidos-3d') {
    const handleExploreSolid = (solidId: SolidKey, usedTool: boolean) => {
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
    };

    return (
      <ExperienceViewportShell
        subtitle="GeoFormas 3D / 2D · Matemática e Geometria Espacial"
        title="Laboratório de Sólidos Geométricos"
        statusContent={
          <span>
            Sólidos inspecionados:{' '}
            <span className="font-mono tabular-nums font-bold text-indigo-700">
              {inspectedSolids.length}/5
            </span>
          </span>
        }
        fallback2D={<GeometrySolids2D onExploreSolid={handleExploreSolid} />}
      >
        <GeometrySolids3D onExploreSolid={handleExploreSolid} />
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
        statusContent={<span>Experimente exemplos e complete os desafios em branco</span>}
      >
        <MathLabInteractive
          onCompletePractice={() => {
            onCompleteStep('visit-matematica');
            onCompleteStep('practice-matematica');
          }}
          onCompleteMissionQuiz={onCompleteClassicMission}
          isMathMissionCompleted={completedClassicMissionIds.includes('missao-matematica')}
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

  // 8. LABORATÓRIO DE SEGURANÇA DIGITAL (DETETIVE DIGITAL — BNCC EF03CO09)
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
          <p className="text-xs font-semibold text-teal-800">
            Cidadania Digital · BNCC EF03CO09 · Simulação educativa com páginas fictícias
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Laboratório do Detetive Digital
          </h1>
          <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
            Treine seu olhar em exemplos simulados para reconhecer links seguros, proteger dados pessoais e testar o bloqueio do Escudo Chrome Kids.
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

      {/* Simulação educativa claramente identificada */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-amber-800">
            Simulação educativa · Os endereços abaixo são fictícios e seguros para teste dentro do simulador
          </p>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Desafio Prático: Qual link é seguro e qual deve ser bloqueado?
          </h2>
        </div>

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
              label: '[Simulação fictícia] Clique aqui e ganhe prêmio grátis agora!',
              url: 'http://ganhe-premios-gratis.exemplo/sorteio',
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
              label: '[Simulação fictícia] Baixar jogo secreto (download.exe)',
              url: 'http://arquivo-suspeito.exemplo/download.exe',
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
                          Armadilha simulada identificada
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          Site escolar seguro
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
