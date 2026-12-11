import React, { useState } from 'react';
import {
  CloudRain,
  Droplets,
  Eye,
  Flame,
  Layers,
  Pause,
  Play,
  Sun,
} from 'lucide-react';
import { ContinentKey } from '../three/EarthGlobe3D';
import { LandformFocus } from '../three/GeographyLandforms3D';
import { SolidKey } from '../three/GeometrySolids3D';
import { PlanetKey } from '../three/SolarSystem3D';

// ============================================================================
// 1. SISTEMA SOLAR 2D INTERATIVO
// ============================================================================
const PLANETS_2D: {
  id: PlanetKey;
  name: string;
  color: string;
  orbitR: number;
  cx: number;
  cy: number;
  r: number;
  summary: string;
  curiosity: string;
}[] = [
  {
    id: 'sol',
    name: 'Sol',
    color: '#f59e0b',
    orbitR: 0,
    cx: 220,
    cy: 150,
    r: 32,
    summary: 'Estrela central que ilumina e aquece todo o Sistema Solar.',
    curiosity: 'Sua gravidade mantém todos os planetas girando em órbita.',
  },
  {
    id: 'terra',
    name: 'Terra e Lua',
    color: '#2563eb',
    orbitR: 68,
    cx: 288,
    cy: 150,
    r: 14,
    summary: 'Nosso planeta azul com água líquida, atmosfera e a Lua girando ao redor.',
    curiosity: 'Leva cerca de 365 dias para dar uma volta completa ao redor do Sol.',
  },
  {
    id: 'marte',
    name: 'Marte',
    color: '#dc2626',
    orbitR: 108,
    cx: 132,
    cy: 90,
    r: 12,
    summary: 'Planeta vermelho coberto por poeira rica em ferro e grandes vulcões antigos.',
    curiosity: 'Recebeu vários robôs exploradores enviados da Terra.',
  },
  {
    id: 'saturno',
    name: 'Saturno',
    color: '#d97706',
    orbitR: 142,
    cx: 356,
    cy: 112,
    r: 18,
    summary: 'Gigante gasoso famoso por seus grandes anéis brilhantes de gelo e rocha.',
    curiosity: 'É o segundo maior planeta do Sistema Solar.',
  },
];

export const SolarSystem2D: React.FC<{ onInspectPlanet: (planetId: PlanetKey) => void }> = ({
  onInspectPlanet,
}) => {
  const [selected, setSelected] = useState<PlanetKey>('terra');
  const [orbitRunning, setOrbitRunning] = useState(true);
  const current = PLANETS_2D.find((p) => p.id === selected) || PLANETS_2D[1];

  const handleSelect = (id: PlanetKey) => {
    setSelected(id);
    onInspectPlanet(id);
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-white p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-sky-300">
              Mapa Interativo 2D · Toque em um astro para inspecionar
            </span>
            <button
              type="button"
              onClick={() => setOrbitRunning((v) => !v)}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
            >
              {orbitRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {orbitRunning ? 'Pausar marcação' : 'Destacar órbitas'}
            </button>
          </div>

          <svg
            viewBox="0 0 440 300"
            role="img"
            aria-label="Diagrama interativo 2D do Sistema Solar com Sol, Terra, Marte e Saturno"
            className="w-full h-64 sm:h-80 rounded-xl bg-slate-950 border border-slate-800"
          >
            {[68, 108, 142].map((r) => (
              <circle
                key={r}
                cx="220"
                cy="150"
                r={r}
                fill="none"
                stroke={orbitRunning ? '#38bdf8' : '#334155'}
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
            ))}

            {PLANETS_2D.map((p) => {
              const active = selected === p.id;
              return (
                <g
                  key={p.id}
                  onClick={() => handleSelect(p.id)}
                  className="cursor-pointer"
                >
                  {p.id === 'saturno' && (
                    <ellipse
                      cx={p.cx}
                      cy={p.cy}
                      rx={30}
                      ry={9}
                      fill="none"
                      stroke="#fde68a"
                      strokeWidth="4"
                    />
                  )}
                  <circle
                    cx={p.cx}
                    cy={p.cy}
                    r={p.r}
                    fill={p.color}
                    stroke={active ? '#ffffff' : 'transparent'}
                    strokeWidth="3"
                  />
                  <text
                    x={p.cx}
                    y={p.cy + p.r + 15}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#f8fafc"
                  >
                    {p.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {PLANETS_2D.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelect(p.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  selected === p.id
                    ? 'bg-blue-600 text-white border-blue-400'
                    : 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2" aria-live="polite">
            <h2 className="font-display text-xl font-bold text-white">{current.name}</h2>
            <p className="text-sm text-slate-200 leading-relaxed">{current.summary}</p>
            <p className="text-xs text-sky-300 leading-relaxed">{current.curiosity}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. CICLO DA ÁGUA 2D INTERATIVO
// ============================================================================
export const WaterCycle2D: React.FC<{
  onInteractStage: (stage: 'evaporacao' | 'condensacao' | 'precipitacao', heat: number) => void;
}> = ({ onInteractStage }) => {
  const [heat, setHeat] = useState(55);
  const [stage, setStage] = useState<'evaporacao' | 'condensacao' | 'precipitacao'>('evaporacao');

  const handleHeatChange = (val: number) => {
    setHeat(val);
    const nextStage = val >= 75 ? 'precipitacao' : val >= 50 ? 'condensacao' : 'evaporacao';
    setStage(nextStage);
    onInteractStage(nextStage, val);
  };

  const handleStageButton = (s: 'evaporacao' | 'condensacao' | 'precipitacao') => {
    setStage(s);
    const nextHeat = s === 'precipitacao' ? 88 : s === 'condensacao' ? 65 : 42;
    setHeat(nextHeat);
    onInteractStage(s, nextHeat);
  };

  return (
    <div className="h-full overflow-y-auto bg-sky-50 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-4">
          <svg
            viewBox="0 0 460 280"
            role="img"
            aria-label={`Diagrama 2D do Ciclo da Água na etapa ${stage} com calor do Sol em ${heat} por cento`}
            className="w-full h-64 sm:h-80 rounded-xl bg-sky-100 border border-sky-200"
          >
            {/* Sol */}
            <circle cx="72" cy="58" r={22 + heat * 0.14} fill="#f59e0b" />
            {/* Montanha */}
            <polygon points="270,220 355,95 445,220" fill="#64748b" />
            <polygon points="325,138 355,95 385,138" fill="#f8fafc" />
            {/* Lago */}
            <rect x="0" y="210" width="460" height="70" fill="#0284c7" />
            {/* Vapor subindo */}
            <g stroke="#0369a1" strokeWidth="3" strokeDasharray="4 4" fill="none">
              <path d="M95 205 Q105 170 95 130" />
              <path d="M145 205 Q155 170 145 130" />
              <path d="M195 205 Q205 170 195 130" />
            </g>
            {/* Nuvens */}
            <g fill={stage === 'precipitacao' ? '#475569' : '#ffffff'}>
              <circle cx="240" cy="78" r="24" />
              <circle cx="268" cy="72" r="28" />
              <circle cx="298" cy="80" r="22" />
            </g>
            {/* Chuva */}
            {heat >= 70 && (
              <g stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round">
                {[240, 260, 280, 300].map((x) => (
                  <line key={x} x1={x} y1="108" x2={x - 8} y2="165" />
                ))}
              </g>
            )}
            <text x="145" y="246" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
              Lago e Rio (Evaporação)
            </text>
            <text x="270" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
              {stage === 'precipitacao' ? 'Chuva (Precipitação)' : 'Nuvens (Condensação)'}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Controles do Ciclo da Água (2D)
          </h2>
          <label className="block text-xs font-bold text-slate-800">
            <div className="flex justify-between mb-1">
              <span className="inline-flex items-center gap-1">
                <Sun className="w-4 h-4 text-amber-500" />
                Calor do Sol
              </span>
              <span className="font-mono tabular-nums">{heat}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={heat}
              onChange={(e) => handleHeatChange(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>

          <div className="space-y-2">
            {([
              { id: 'evaporacao' as const, label: '1. Evaporação (água vira vapor)' },
              { id: 'condensacao' as const, label: '2. Condensação (forma nuvens)' },
              { id: 'precipitacao' as const, label: '3. Precipitação (faz chover!)' },
            ]).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleStageButton(item.id)}
                className={`w-full min-h-[42px] text-left px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                  stage === item.id
                    ? 'bg-sky-700 text-white border-sky-700'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-700 leading-relaxed" aria-live="polite">
            <CloudRain className="w-4 h-4 inline mr-1 text-sky-700" />
            {heat >= 75
              ? 'O calor elevou bastante vapor: as nuvens ficaram pesadas e começou a chover nas montanhas!'
              : 'Aumente o calor do Sol acima de 75% ou toque em Precipitação para fazer chover.'}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. PLANTAS & FOTOSSÍNTESE 2D INTERATIVO
// ============================================================================
export const PlantLab2D: React.FC<{ onBalanceCare: (sun: number, water: number) => void }> = ({
  onBalanceCare,
}) => {
  const [sun, setSun] = useState(40);
  const [water, setWater] = useState(40);

  const healthy = sun >= 60 && water >= 60;
  const stemHeight = Math.round(50 + ((sun + water) / 200) * 90);

  const update = (nextSun: number, nextWater: number) => {
    setSun(nextSun);
    setWater(nextWater);
    onBalanceCare(nextSun, nextWater);
  };

  return (
    <div className="h-full overflow-y-auto bg-emerald-50/50 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4">
          <svg
            viewBox="0 0 400 280"
            role="img"
            aria-label={`Ilustração 2D da planta com luz solar em ${sun} por cento e água em ${water} por cento`}
            className="w-full h-64 sm:h-80 rounded-xl bg-sky-50 border border-slate-200"
          >
            {/* Sol */}
            <circle cx="65" cy="55" r={18 + sun * 0.16} fill="#fbbf24" />
            {/* Solo */}
            <rect x="0" y="210" width="400" height="70" fill="#78350f" />
            {/* Raízes */}
            <path d="M200 210 L175 248 M200 210 L200 258 M200 210 L228 245" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" />
            {/* Caule */}
            <line x1="200" y1="210" x2="200" y2={210 - stemHeight} stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
            {/* Folhas */}
            <ellipse cx="172" cy={210 - stemHeight * 0.55} rx="26" ry="12" fill={healthy ? '#16a34a' : '#84cc16'} />
            <ellipse cx="228" cy={210 - stemHeight * 0.72} rx="26" ry="12" fill={healthy ? '#16a34a' : '#84cc16'} />
            {/* Flor */}
            <circle cx="200" cy={210 - stemHeight} r={healthy ? 20 : 11} fill={healthy ? '#ec4899' : '#fbbf24'} />
            <circle cx="200" cy={210 - stemHeight} r="8" fill="#fef08a" />
            {/* Bolhas de Oxigênio */}
            {healthy && (
              <g fill="#0ea5e9">
                <circle cx="245" cy="80" r="8" />
                <circle cx="268" cy="58" r="6" />
                <text x="284" y="64" fontSize="13" fontWeight="700" fill="#0369a1">O₂ Oxigênio!</text>
              </g>
            )}
          </svg>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Cuidados da Planta (Versão 2D)
          </h2>
          <label className="block text-xs font-bold text-slate-800">
            <div className="flex justify-between mb-1">
              <span className="inline-flex items-center gap-1"><Sun className="w-4 h-4 text-amber-500" /> Luz Solar</span>
              <span className="font-mono tabular-nums">{sun}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sun}
              onChange={(e) => update(Number(e.target.value), water)}
              className="w-full accent-amber-500"
            />
          </label>

          <label className="block text-xs font-bold text-slate-800">
            <div className="flex justify-between mb-1">
              <span className="inline-flex items-center gap-1"><Droplets className="w-4 h-4 text-sky-600" /> Água nas Raízes</span>
              <span className="font-mono tabular-nums">{water}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={water}
              onChange={(e) => update(sun, Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </label>

          <div
            aria-live="polite"
            className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
              healthy
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {healthy
              ? 'Fotossíntese ativa! Com luz solar e água equilibradas (≥ 60%), a planta cresce forte e libera oxigênio.'
              : 'Aumente a Luz Solar e a Água para pelo menos 60% cada para ativar a fotossíntese.'}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. RELEVO E VULCÃO 2D INTERATIVO
// ============================================================================
export const GeographyLandforms2D: React.FC<{
  onExploreLandform: (focus: LandformFocus, erupting: boolean) => void;
}> = ({ onExploreLandform }) => {
  const [focus, setFocus] = useState<LandformFocus>('paisagem');
  const [erupting, setErupting] = useState(false);

  const selectRegion = (next: LandformFocus, nextErupt = erupting) => {
    setFocus(next);
    setErupting(nextErupt);
    onExploreLandform(next, nextErupt);
  };

  const descriptions: Record<LandformFocus, string> = {
    paisagem: 'Toque no vulcão, no planalto ou na planície com rio para estudar cada forma de relevo.',
    vulcao: 'O vulcão é uma abertura na crosta terrestre por onde o magma sobe em forma de lava e cinzas.',
    planalto: 'O planalto (como as chapadas do Brasil) é um terreno elevado com topo relativamente plano onde nascem rios.',
    planicie: 'A planície é um terreno mais baixo e plano, onde os rios correm devagar até o litoral.',
  };

  return (
    <div className="h-full overflow-y-auto bg-orange-50/40 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-4">
          <svg
            viewBox="0 0 460 270"
            role="img"
            aria-label="Maquete 2D interativa de relevo com vulcão, planalto, planície e litoral"
            className="w-full h-64 sm:h-80 rounded-xl bg-sky-100 border border-slate-200"
          >
            {/* Vulcão */}
            <g onClick={() => selectRegion('vulcao')} className="cursor-pointer">
              <polygon points="30,220 95,88 160,220" fill="#57534e" />
              <polygon points="82,115 95,88 108,115" fill={erupting ? '#ef4444' : '#78716c'} />
              {erupting && (
                <>
                  <circle cx="95" cy="70" r="14" fill="#f97316" />
                  <circle cx="82" cy="54" r="10" fill="#fbbf24" />
                  <circle cx="110" cy="56" r="9" fill="#ef4444" />
                </>
              )}
              <text x="95" y="242" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Vulcão</text>
            </g>

            {/* Planalto / Chapada */}
            <g onClick={() => selectRegion('planalto')} className="cursor-pointer">
              <polygon points="165,220 190,128 295,128 315,220" fill="#b45309" />
              <rect x="190" y="128" width="105" height="12" fill="#16a34a" />
              <text x="242" y="242" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Planalto</text>
            </g>

            {/* Planície e Litoral */}
            <g onClick={() => selectRegion('planicie')} className="cursor-pointer">
              <rect x="310" y="195" width="90" height="25" fill="#22c55e" />
              <rect x="400" y="195" width="60" height="25" fill="#0284c7" />
              <text x="375" y="242" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Planície / Mar</text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Explorar Relevo (2D)</h2>
          <div className="grid grid-cols-1 gap-2">
            {([
              { id: 'vulcao' as const, label: 'Inspecionar Vulcão' },
              { id: 'planalto' as const, label: 'Inspecionar Planalto (Chapada)' },
              { id: 'planicie' as const, label: 'Inspecionar Planície e Litoral' },
            ]).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => selectRegion(btn.id)}
                className={`min-h-[42px] text-left px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                  focus === btn.id ? 'bg-orange-700 text-white border-orange-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => selectRegion('vulcao', !erupting)}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
          >
            <Flame className="w-4 h-4" />
            {erupting ? 'Pausar Erupção' : 'Ativar Erupção do Vulcão'}
          </button>

          <p className="text-xs text-slate-700 leading-relaxed" aria-live="polite">
            {descriptions[focus]}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. GLOBO TERRESTRE 2D INTERATIVO (CONTINENTES + DIA E NOITE)
// ============================================================================
const CONTINENTS_2D: { id: ContinentKey; label: string; x: number; y: number; fact: string }[] = [
  { id: 'brasil', label: 'Brasil / América', x: 145, y: 165, fact: 'O Brasil fica na América do Sul e abriga a Floresta Amazônica.' },
  { id: 'europa', label: 'Europa', x: 245, y: 88, fact: 'Continente no hemisfério norte ligado por terra à Ásia.' },
  { id: 'africa', label: 'África', x: 252, y: 150, fact: 'Berço da humanidade, cortada pela Linha do Equador.' },
  { id: 'asia', label: 'Ásia', x: 342, y: 104, fact: 'Maior continente em área e população do planeta Terra.' },
  { id: 'oceania', label: 'Oceania', x: 382, y: 184, fact: 'Reúne Austrália, Nova Zelândia e milhares de ilhas no Oceano Pacífico, lar de cangurus e coalas.' },
  { id: 'antartida', label: 'Antártida', x: 245, y: 238, fact: 'Continente gelado no Polo Sul dedicado à pesquisa científica.' },
];

export const EarthGlobe2D: React.FC<{
  onInspectGlobe: (continent: ContinentKey, solarHour: number) => void;
}> = ({ onInspectGlobe }) => {
  const [continent, setContinent] = useState<ContinentKey>('brasil');
  const [solarHour, setSolarHour] = useState(12);

  const active = CONTINENTS_2D.find((c) => c.id === continent) || CONTINENTS_2D[0];
  const nightBandX = ((solarHour / 24) * 460 + 230) % 460;

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-white p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <svg
            viewBox="0 0 460 270"
            role="img"
            aria-label={`Planisfério 2D interativo mostrando continentes e faixa de dia e noite às ${solarHour} horas`}
            className="w-full h-64 sm:h-80 rounded-xl bg-sky-900 border border-slate-700"
          >
            {/* Linha do Equador */}
            <line x1="0" y1="145" x2="460" y2="145" stroke="#38bdf8" strokeDasharray="6 4" strokeWidth="1.5" />
            {/* Formas dos continentes */}
            <ellipse cx="145" cy="165" rx="34" ry="52" fill="#16a34a" />
            <ellipse cx="115" cy="90" rx="45" ry="30" fill="#15803d" />
            <ellipse cx="245" cy="88" rx="30" ry="20" fill="#22c55e" />
            <ellipse cx="252" cy="155" rx="36" ry="44" fill="#65a30d" />
            <ellipse cx="342" cy="108" rx="58" ry="36" fill="#16a34a" />
            <ellipse cx="382" cy="184" rx="28" ry="19" fill="#84cc16" />
            <rect x="120" y="226" width="240" height="24" rx="12" fill="#e2e8f0" />

            {/* Faixa de Noite (rotação) */}
            <rect x={nightBandX} y="0" width="200" height="270" fill="rgba(2, 6, 23, 0.58)" />
            {nightBandX + 200 > 460 && (
              <rect x={0} y="0" width={nightBandX + 200 - 460} height="270" fill="rgba(2, 6, 23, 0.58)" />
            )}

            {/* Pinos clicáveis */}
            {CONTINENTS_2D.map((c) => {
              const selected = continent === c.id;
              return (
                <g
                  key={c.id}
                  onClick={() => {
                    setContinent(c.id);
                    onInspectGlobe(c.id, solarHour);
                  }}
                  className="cursor-pointer"
                >
                  <circle cx={c.x} cy={c.y} r={selected ? 11 : 8} fill={selected ? '#f59e0b' : '#ffffff'} stroke="#0f172a" strokeWidth="2.5" />
                  <text x={c.x} y={c.y - 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                    {c.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Planisfério 2D · Dia e Noite</h2>
          <label className="block text-xs font-bold text-slate-200">
            <div className="flex justify-between mb-1">
              <span>Horário solar (rotação da Terra)</span>
              <span className="font-mono tabular-nums text-sky-300">{String(solarHour).padStart(2, '0')}:00</span>
            </div>
            <input
              type="range"
              min={0}
              max={23}
              value={solarHour}
              onChange={(e) => {
                const h = Number(e.target.value);
                setSolarHour(h);
                onInspectGlobe(continent, h);
              }}
              className="w-full accent-sky-400"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {CONTINENTS_2D.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setContinent(c.id);
                  onInspectGlobe(c.id, solarHour);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  continent === c.id ? 'bg-sky-600 text-white border-sky-400' : 'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-200 leading-relaxed" aria-live="polite">
            <strong>{active.label}:</strong> {active.fact}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. SÓLIDOS GEOMÉTRICOS 2D INTERATIVO
// ============================================================================
const SOLIDS_2D: {
  id: SolidKey;
  name: string;
  faces: string;
  edges: string;
  vertices: string;
  summary: string;
}[] = [
  { id: 'cubo', name: 'Cubo', faces: '6 faces quadradas', edges: '12 arestas', vertices: '8 vértices', summary: 'Poliedro com todas as faces quadradas iguais.' },
  { id: 'piramide', name: 'Pirâmide', faces: '5 faces (1 base + 4 triângulos)', edges: '8 arestas', vertices: '5 vértices', summary: 'Poliedro com base quadrada e ponta no topo.' },
  { id: 'cilindro', name: 'Cilindro', faces: '2 bases circulares + 1 superfície curva', edges: '0 arestas retas', vertices: '0 vértices', summary: 'Corpo redondo que rola de lado, como uma lata.' },
  { id: 'cone', name: 'Cone', faces: '1 base circular + 1 superfície curva', edges: '0 arestas retas', vertices: '1 vértice (ponta)', summary: 'Corpo redondo com base circular e ponta.' },
  { id: 'esfera', name: 'Esfera', faces: '1 superfície curva', edges: '0 arestas', vertices: '0 vértices', summary: 'Corpo redondo perfeito em todas as direções, como uma bola.' },
];

export const GeometrySolids2D: React.FC<{
  onExploreSolid: (solidId: SolidKey, usedTool: boolean) => void;
}> = ({ onExploreSolid }) => {
  const [solid, setSolid] = useState<SolidKey>('cubo');
  const [xray, setXray] = useState(false);
  const [openFaces, setOpenFaces] = useState(false);

  const active = SOLIDS_2D.find((s) => s.id === solid) || SOLIDS_2D[0];

  const handleSelectSolid = (id: SolidKey) => {
    setSolid(id);
    onExploreSolid(id, xray || openFaces);
  };

  return (
    <div className="h-full overflow-y-auto bg-indigo-50/40 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4">
          <svg
            viewBox="0 0 360 260"
            role="img"
            aria-label={`Visualização 2D do sólido geométrico ${active.name}`}
            className="w-full h-64 sm:h-80 rounded-xl bg-slate-50 border border-slate-200"
          >
            {solid === 'cubo' && (
              <g>
                <polygon
                  points={openFaces ? '110,85 210,85 210,185 110,185' : '110,95 205,95 205,190 110,190'}
                  fill={xray ? 'rgba(79,70,229,0.18)' : '#4f46e5'}
                  stroke="#1e1b4b"
                  strokeWidth="3"
                />
                <polygon
                  points={openFaces ? '145,45 245,45 205,85 110,85' : '145,60 240,60 205,95 110,95'}
                  fill={xray ? 'rgba(99,102,241,0.18)' : '#818cf8'}
                  stroke="#1e1b4b"
                  strokeWidth="3"
                />
                <polygon
                  points={openFaces ? '215,85 250,50 250,145 215,185' : '205,95 240,60 240,155 205,190'}
                  fill={xray ? 'rgba(55,48,163,0.18)' : '#3730a3'}
                  stroke="#1e1b4b"
                  strokeWidth="3"
                />
                {[
                  [110, 95], [205, 95], [205, 190], [110, 190],
                  [145, 60], [240, 60], [240, 155],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="5" fill="#f59e0b" />
                ))}
              </g>
            )}
            {solid === 'piramide' && (
              <g>
                <polygon points="180,45 105,195 200,210" fill={xray ? 'rgba(79,70,229,0.2)' : '#6366f1'} stroke="#1e1b4b" strokeWidth="3" />
                <polygon points="180,45 200,210 260,180" fill={xray ? 'rgba(55,48,163,0.2)' : '#4338ca'} stroke="#1e1b4b" strokeWidth="3" />
                {[[180, 45], [105, 195], [200, 210], [260, 180]].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="5" fill="#f59e0b" />
                ))}
              </g>
            )}
            {solid === 'cilindro' && (
              <g>
                <rect x="125" y="75" width="110" height="115" fill={xray ? 'rgba(14,165,233,0.2)' : '#0284c7'} stroke="#0c4a6e" strokeWidth="3" />
                <ellipse cx="180" cy="75" rx="55" ry="18" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="3" />
                <ellipse cx="180" cy="190" rx="55" ry="18" fill="#0369a1" stroke="#0c4a6e" strokeWidth="3" />
              </g>
            )}
            {solid === 'cone' && (
              <g>
                <polygon points="180,48 118,195 242,195" fill={xray ? 'rgba(217,119,6,0.2)' : '#f59e0b'} stroke="#78350f" strokeWidth="3" />
                <ellipse cx="180" cy="195" rx="62" ry="18" fill="#d97706" stroke="#78350f" strokeWidth="3" />
                <circle cx="180" cy="48" r="6" fill="#dc2626" />
              </g>
            )}
            {solid === 'esfera' && (
              <g>
                <circle cx="180" cy="130" r="72" fill={xray ? 'rgba(16,185,129,0.2)' : '#10b981'} stroke="#064e3b" strokeWidth="3" />
                <ellipse cx="180" cy="130" rx="72" ry="22" fill="none" stroke="#064e3b" strokeWidth="2" strokeDasharray="5 5" />
              </g>
            )}
          </svg>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Sólidos Geométricos (2D)</h2>
          <div className="flex flex-wrap gap-2">
            {SOLIDS_2D.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSolid(s.id)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  solid === s.id ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !xray;
                setXray(next);
                onExploreSolid(solid, true);
              }}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                xray ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-300'
              }`}
            >
              <Eye className="w-4 h-4" />
              Modo Raio-X
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !openFaces;
                setOpenFaces(next);
                onExploreSolid(solid, true);
              }}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                openFaces ? 'bg-indigo-700 text-white border-indigo-700' : 'bg-white border-slate-300'
              }`}
            >
              <Layers className="w-4 h-4" />
              Abrir Faces
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1" aria-live="polite">
            <p className="font-bold text-slate-900">{active.name}</p>
            <p className="text-slate-700">{active.summary}</p>
            <p className="font-mono text-indigo-800 pt-1">
              {active.faces} · {active.edges} · {active.vertices}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
