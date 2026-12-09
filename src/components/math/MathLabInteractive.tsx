import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Grid2x2,
  Minus,
  PieChart,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { MISSIONS_DATA } from '../../data/safeFilter';
import { MissionDefinition } from '../../types/browser';

interface MathLabInteractiveProps {
  onCompletePractice: (mode: 'fracoes' | 'material-dourado') => void;
  onCompleteMissionQuiz?: (mission: MissionDefinition) => void;
  isMathMissionCompleted?: boolean;
}

const DENOMINATOR_NAMES: Record<number, { singular: string; plural: string }> = {
  2: { singular: 'meio', plural: 'meios' },
  3: { singular: 'terço', plural: 'terços' },
  4: { singular: 'quarto', plural: 'quartos' },
  5: { singular: 'quinto', plural: 'quintos' },
  6: { singular: 'sexto', plural: 'sextos' },
  8: { singular: 'oitavo', plural: 'oitavos' },
  10: { singular: 'décimo', plural: 'décimos' },
};

const NUMERATOR_NAMES = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
];

function readFractionInPortuguese(num: number, den: number): string {
  if (num === 0) return 'Nenhuma parte pintada (0 inteiro)';
  if (num === den) return `${NUMERATOR_NAMES[num]} ${DENOMINATOR_NAMES[den].plural} (1 inteiro completo!)`;
  const unit = num === 1 ? DENOMINATOR_NAMES[den].singular : DENOMINATOR_NAMES[den].plural;
  return `${NUMERATOR_NAMES[num]} ${unit}`;
}

function numberToPortugueseWords(n: number): string {
  if (n === 0) return 'zero';
  if (n === 100) return 'cem';

  const hundreds = [
    '',
    'cento',
    'duzentos',
    'trezentos',
    'quatrocentos',
    'quinhentos',
    'seiscentos',
    'setecentos',
    'oitocentos',
    'novecentos',
  ];
  const tens = [
    '',
    'dez',
    'vinte',
    'trinta',
    'quarenta',
    'cinquenta',
    'sessenta',
    'setenta',
    'oitenta',
    'noventa',
  ];
  const teens = [
    'dez',
    'onze',
    'doze',
    'treze',
    'quatorze',
    'quinze',
    'dezesseis',
    'dezessete',
    'dezoito',
    'dezenove',
  ];
  const ones = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];

  const c = Math.floor(n / 100);
  const rem = n % 100;
  const d = Math.floor(rem / 10);
  const u = rem % 10;

  const parts: string[] = [];
  if (c > 0) parts.push(hundreds[c]);
  if (rem >= 10 && rem <= 19) {
    parts.push(teens[rem - 10]);
  } else {
    if (d > 0) parts.push(tens[d]);
    if (u > 0) parts.push(ones[u]);
  }
  return parts.join(' e ');
}

interface FractionChallenge {
  id: string;
  prompt: string;
  targetRatio: number;
  hint: string;
}

const FRACTION_CHALLENGES: FractionChallenge[] = [
  {
    id: 'metade',
    prompt: 'Pinte exatamente metade (1/2 ou equivalente) da pizza!',
    targetRatio: 0.5,
    hint: 'Por exemplo: 1 de 2 fatias, 2 de 4 fatias ou 4 de 8 fatias.',
  },
  {
    id: 'tres-quartos',
    prompt: 'Monte a fração três quartos (3/4) na pizza!',
    targetRatio: 0.75,
    hint: 'Divida em 4 partes iguais e pinte 3 fatias (ou 6 de 8).',
  },
  {
    id: 'um-terco',
    prompt: 'Mostre um terço (1/3) da pizza pintado!',
    targetRatio: 1 / 3,
    hint: 'Divida em 3 partes iguais e pinte 1 fatia (ou 2 de 6).',
  },
  {
    id: 'inteiro',
    prompt: 'Complete 1 inteiro pintando todas as fatias da pizza!',
    targetRatio: 1,
    hint: 'Quando o numerador é igual ao denominador, temos 1 inteiro.',
  },
];

const GOLD_CHALLENGES = [
  { target: 124, hint: '1 placa de centena + 2 barras de dezena + 4 cubinhos.' },
  { target: 235, hint: '2 placas de centena + 3 barras de dezena + 5 cubinhos.' },
  { target: 108, hint: '1 placa de centena + 0 dezenas + 8 cubinhos.' },
  { target: 312, hint: '3 placas de centena + 1 barra de dezena + 2 cubinhos.' },
];

export const MathLabInteractive: React.FC<MathLabInteractiveProps> = ({
  onCompletePractice,
  onCompleteMissionQuiz,
  isMathMissionCompleted = false,
}) => {
  const [activeTab, setActiveTab] = useState<'fracoes' | 'material-dourado'>('fracoes');

  // Modo explícito: Exemplo guiado vs Desafio (começa sem preencher a resposta do desafio!)
  const [fractionMode, setFractionMode] = useState<'exemplo' | 'desafio'>('desafio');
  const [denominator, setDenominator] = useState<number>(4);
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [fractionChallengeIdx, setFractionChallengeIdx] = useState<number>(0);
  const [fractionCheckState, setFractionCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [fractionFeedback, setFractionFeedback] = useState<string>('');
  const [fractionHasActed, setFractionHasActed] = useState<boolean>(false);

  // Estado 2: Material Dourado (Centenas, Dezenas, Unidades) — começa zerado no desafio!
  const [goldMode, setGoldMode] = useState<'exemplo' | 'desafio'>('desafio');
  const [hundreds, setHundreds] = useState<number>(0);
  const [tens, setTens] = useState<number>(0);
  const [ones, setOnes] = useState<number>(0);
  const [goldChallengeIdx, setGoldChallengeIdx] = useState<number>(0);
  const [goldCheckState, setGoldCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [goldFeedback, setGoldFeedback] = useState<string>('');
  const [goldHasActed, setGoldHasActed] = useState<boolean>(false);
  const [regroupMessage, setRegroupMessage] = useState<string>('');

  // Etapa final da missão dentro da própria atividade
  const [finalQuizOpen, setFinalQuizOpen] = useState(false);
  const [finalQuizChoice, setFinalQuizChoice] = useState<number | null>(null);
  const [finalQuizStatus, setFinalQuizStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const mathMission = MISSIONS_DATA.find((m) => m.id === 'missao-matematica');

  const numerator = selectedSlices.length;
  const fractionRatio = numerator / denominator;
  const fractionPercent = Math.round(fractionRatio * 100);
  const activeFractionChallenge = FRACTION_CHALLENGES[fractionChallengeIdx];
  const isLastFractionChallenge = fractionChallengeIdx === FRACTION_CHALLENGES.length - 1;

  const goldTotal = hundreds * 100 + tens * 10 + ones;
  const activeGoldChallenge = GOLD_CHALLENGES[goldChallengeIdx];
  const isLastGoldChallenge = goldChallengeIdx === GOLD_CHALLENGES.length - 1;

  // --- Handlers Frações ---
  const showFractionExample = () => {
    setFractionMode('exemplo');
    setDenominator(4);
    setSelectedSlices([0, 1]);
    setFractionCheckState('idle');
    setFractionFeedback(
      'Exemplo guiado: dividimos o inteiro em 4 partes iguais (denominador 4) e pintamos 2 fatias (numerador 2), formando 2/4 = metade (50%).'
    );
  };

  const startFractionChallenge = (idx = 0) => {
    setFractionMode('desafio');
    setFractionChallengeIdx(idx);
    setDenominator(4);
    setSelectedSlices([]);
    setFractionCheckState('idle');
    setFractionFeedback('');
    setFractionHasActed(false);
  };

  const handleChangeDenominator = (nextDen: number) => {
    setDenominator(nextDen);
    const keepCount = Math.min(selectedSlices.length, nextDen);
    setSelectedSlices(Array.from({ length: keepCount }, (_, i) => i));
    setFractionHasActed(true);
    setFractionCheckState('idle');
    setFractionFeedback('');
  };

  const handleToggleSlice = (idx: number) => {
    setSelectedSlices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
    setFractionHasActed(true);
    setFractionCheckState('idle');
    setFractionFeedback('');
  };

  const handleCheckFraction = () => {
    if (!fractionHasActed || numerator === 0) {
      setFractionCheckState('wrong');
      setFractionFeedback('Pinte pelo menos uma fatia na pizza ou na barra antes de conferir sua resposta.');
      return;
    }
    const isRight = Math.abs(fractionRatio - activeFractionChallenge.targetRatio) < 0.001;
    if (isRight) {
      setFractionCheckState('correct');
      setFractionFeedback(
        `Acertou! Você montou ${numerator}/${denominator} (${readFractionInPortuguese(numerator, denominator)}), que corresponde exatamente ao desafio.`
      );
      onCompletePractice('fracoes');
    } else {
      setFractionCheckState('wrong');
      setFractionFeedback(
        `Você montou ${numerator}/${denominator} (${fractionPercent}%), mas o objetivo pede ${Math.round(
          activeFractionChallenge.targetRatio * 100
        )}%. Dica: ${activeFractionChallenge.hint}`
      );
    }
  };

  // --- Handlers Material Dourado (mantendo reagrupamento automático Base 10) ---
  const showGoldExample = () => {
    setGoldMode('exemplo');
    setHundreds(1);
    setTens(3);
    setOnes(5);
    setGoldCheckState('idle');
    setRegroupMessage('');
    setGoldFeedback(
      'Exemplo guiado: o número 135 é formado por 1 placa de centena (100) + 3 barras de dezena (30) + 5 cubinhos (5).'
    );
  };

  const startGoldChallenge = (idx = 0) => {
    setGoldMode('desafio');
    setGoldChallengeIdx(idx);
    setHundreds(0);
    setTens(0);
    setOnes(0);
    setGoldCheckState('idle');
    setGoldFeedback('');
    setGoldHasActed(false);
    setRegroupMessage('');
  };

  const handleAdjustGold = (unit: 'hundreds' | 'tens' | 'ones', delta: number) => {
    const prevOnes = ones;
    const prevTens = tens;
    let total = goldTotal;
    if (unit === 'hundreds') total += delta * 100;
    if (unit === 'tens') total += delta * 10;
    if (unit === 'ones') total += delta;
    total = Math.max(0, Math.min(599, total));

    const nextH = Math.floor(total / 100);
    const nextT = Math.floor((total % 100) / 10);
    const nextO = total % 10;

    if (unit === 'ones' && delta > 0 && prevOnes === 9 && nextO === 0) {
      setRegroupMessage('Troca Base 10: 10 unidades viraram automaticamente 1 barra de dezena!');
    } else if (unit === 'tens' && delta > 0 && prevTens === 9 && nextT === 0) {
      setRegroupMessage('Troca Base 10: 10 dezenas viraram automaticamente 1 placa de centena!');
    } else {
      setRegroupMessage('');
    }

    setHundreds(nextH);
    setTens(nextT);
    setOnes(nextO);
    setGoldHasActed(true);
    setGoldCheckState('idle');
    setGoldFeedback('');
  };

  const handleCheckGold = () => {
    if (!goldHasActed || goldTotal === 0) {
      setGoldCheckState('wrong');
      setGoldFeedback('Adicione peças na mesa do Material Dourado antes de conferir sua resposta.');
      return;
    }
    if (goldTotal === activeGoldChallenge.target) {
      setGoldCheckState('correct');
      setGoldFeedback(
        `Perfeito! ${goldTotal} = ${hundreds * 100} + ${tens * 10} + ${ones} (${numberToPortugueseWords(goldTotal)}).`
      );
      onCompletePractice('material-dourado');
    } else {
      const diff = activeGoldChallenge.target - goldTotal;
      setGoldCheckState('wrong');
      setGoldFeedback(
        diff > 0
          ? `Você montou ${goldTotal}. Ainda faltam ${diff} para chegar em ${activeGoldChallenge.target}.`
          : `Você montou ${goldTotal}. Passou ${Math.abs(diff)} do número ${activeGoldChallenge.target}.`
      );
    }
  };

  const handleFinishChallenges = () => {
    onCompletePractice(activeTab);
    setFinalQuizOpen(true);
  };

  const handleSubmitFinalQuiz = () => {
    if (!mathMission || finalQuizChoice === null) return;
    if (finalQuizChoice === mathMission.correctOptionIndex) {
      setFinalQuizStatus('correct');
      onCompleteMissionQuiz?.(mathMission);
    } else {
      setFinalQuizStatus('wrong');
    }
  };

  const buildSlicePath = (index: number, total: number, radius: number, cx: number, cy: number) => {
    const startAngle = (index * 2 * Math.PI) / total - Math.PI / 2;
    const endAngle = ((index + 1) * 2 * Math.PI) / total - Math.PI / 2;
    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="space-y-5">
      {/* Seletor de Laboratório + Botões Ver exemplo / Começar desafio */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Escolha o laboratório de matemática"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 border border-slate-200"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'fracoes'}
            onClick={() => setActiveTab('fracoes')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'fracoes'
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <PieChart className="w-4 h-4 shrink-0" />
            <span>Fábrica de Frações</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'material-dourado'}
            onClick={() => setActiveTab('material-dourado')}
            className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'material-dourado'
                ? 'bg-white text-amber-900 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Grid2x2 className="w-4 h-4 shrink-0" />
            <span>Material Dourado (Base 10)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              activeTab === 'fracoes' ? showFractionExample() : showGoldExample()
            }
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              (activeTab === 'fracoes' ? fractionMode : goldMode) === 'exemplo'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Ver exemplo</span>
          </button>
          <button
            type="button"
            onClick={() =>
              activeTab === 'fracoes' ? startFractionChallenge(0) : startGoldChallenge(0)
            }
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              (activeTab === 'fracoes' ? fractionMode : goldMode) === 'desafio'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Começar desafio</span>
          </button>
        </div>
      </div>

      {/* MODO 1: FÁBRICA DE FRAÇÕES */}
      {activeTab === 'fracoes' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {fractionMode === 'exemplo'
                    ? 'Exemplo Guiado de Fração (2/4 = Metade)'
                    : 'Toque nas fatias para montar a fração'}
                </h2>
                <p className="text-xs text-slate-500">
                  Cada fatia representa <span className="font-mono font-semibold">1/{denominator}</span> do inteiro.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedSlices([]);
                  setFractionCheckState('idle');
                  setFractionFeedback('');
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpar
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
              <svg
                viewBox="0 0 240 240"
                className="w-56 h-56 sm:w-64 sm:h-64 shrink-0"
                role="group"
                aria-label={`Pizza dividida em ${denominator} fatias iguais com ${numerator} selecionadas`}
              >
                <circle cx="120" cy="120" r="108" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
                <circle cx="120" cy="120" r="97" fill="#fef3c7" />

                {Array.from({ length: denominator }).map((_, idx) => {
                  const isSelected = selectedSlices.includes(idx);
                  const d = buildSlicePath(idx, denominator, 95, 120, 120);
                  const midAngle = ((idx + 0.5) * 2 * Math.PI) / denominator - Math.PI / 2;
                  const labelX = 120 + 62 * Math.cos(midAngle);
                  const labelY = 120 + 62 * Math.sin(midAngle);

                  return (
                    <g
                      key={idx}
                      onClick={() => handleToggleSlice(idx)}
                      className="cursor-pointer transition-opacity hover:opacity-90"
                    >
                      <path
                        d={d}
                        fill={isSelected ? '#2563eb' : '#ffffff'}
                        stroke="#1e293b"
                        strokeWidth="2.5"
                      />
                      <text
                        x={labelX}
                        y={labelY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={denominator >= 8 ? '11' : '13'}
                        fontWeight="700"
                        fill={isSelected ? '#ffffff' : '#475569'}
                        className="pointer-events-none select-none font-mono"
                      >
                        1/{denominator}
                      </text>
                    </g>
                  );
                })}
                <circle cx="120" cy="120" r="8" fill="#1e293b" />
              </svg>

              <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-3">
                <div className="inline-flex flex-col items-center px-5 py-3 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="font-mono tabular-nums text-4xl font-bold text-blue-800 leading-none">
                    {numerator}
                  </span>
                  <span className="w-12 h-1 bg-blue-800 rounded-full my-1.5" />
                  <span className="font-mono tabular-nums text-4xl font-bold text-slate-900 leading-none">
                    {denominator}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900 capitalize">
                    {readFractionInPortuguese(numerator, denominator)}
                  </p>
                  <p className="text-xs text-slate-600 font-mono tabular-nums">
                    Equivale a {fractionPercent}% de 1 inteiro
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Barra de Fração (também acessível por teclado)</span>
                <span className="font-mono tabular-nums">
                  {numerator} de {denominator} partes
                </span>
              </div>
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))` }}>
                {Array.from({ length: denominator }).map((_, idx) => {
                  const active = selectedSlices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleToggleSlice(idx)}
                      aria-label={`Parte ${idx + 1} de ${denominator}`}
                      className={`min-h-[40px] rounded-lg border text-xs font-mono font-bold transition-colors ${
                        active
                          ? 'bg-blue-600 border-blue-700 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {active ? '1' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  1. Denominador (em quantas partes dividir)
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[2, 3, 4, 5, 6, 8, 10].map((den) => (
                    <button
                      key={den}
                      type="button"
                      onClick={() => handleChangeDenominator(den)}
                      className={`min-h-[42px] min-w-[44px] px-3 rounded-xl font-mono tabular-nums text-sm font-bold transition-colors ${
                        denominator === den
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {den}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <h3 className="font-display text-base font-bold text-slate-900">
                  2. Numerador (quantas partes pegar)
                </h3>
                <div className="mt-2.5 flex items-center gap-3">
                  <button
                    type="button"
                    disabled={numerator <= 0}
                    onClick={() => {
                      setSelectedSlices((prev) => prev.slice(0, -1));
                      setFractionHasActed(true);
                      setFractionCheckState('idle');
                    }}
                    aria-label="Diminuir numerador"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-35"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono tabular-nums text-lg font-bold text-blue-800 min-w-[72px] text-center">
                    {numerator} / {denominator}
                  </span>
                  <button
                    type="button"
                    disabled={numerator >= denominator}
                    onClick={() => {
                      const nextIdx = Array.from({ length: denominator }, (_, i) => i).find(
                        (i) => !selectedSlices.includes(i)
                      );
                      if (nextIdx !== undefined) {
                        setSelectedSlices((prev) => [...prev, nextIdx]);
                        setFractionHasActed(true);
                        setFractionCheckState('idle');
                      }
                    }}
                    aria-label="Aumentar numerador"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-35"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Painel de Exemplo ou Desafio de Frações */}
            <div
              className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                fractionCheckState === 'correct'
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              {fractionMode === 'exemplo' ? (
                <>
                  <p className="text-xs font-bold text-slate-700">Modo Exemplo Guiado</p>
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{fractionFeedback}</p>
                  <button
                    type="button"
                    onClick={() => startFractionChallenge(0)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                  >
                    Começar desafio agora
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-800 inline-flex items-center gap-1.5">
                      <Calculator className="w-4 h-4" />
                      <span>Desafio {fractionChallengeIdx + 1} de {FRACTION_CHALLENGES.length}</span>
                    </span>
                    <span className="text-xs text-slate-500">Começa em branco</span>
                  </div>

                  <p className="font-display text-base font-bold text-slate-900">
                    {activeFractionChallenge.prompt}
                  </p>

                  <div aria-live="polite">
                    {fractionFeedback ? (
                      <p
                        className={`text-xs font-semibold leading-relaxed ${
                          fractionCheckState === 'correct' ? 'text-emerald-800' : 'text-rose-700'
                        }`}
                      >
                        {fractionFeedback}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-600">
                        Monte a fração na pizza ou na barra e depois clique em Conferir resposta.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {fractionCheckState !== 'correct' ? (
                      <button
                        type="button"
                        onClick={handleCheckFraction}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                      >
                        Conferir resposta
                      </button>
                    ) : !isLastFractionChallenge ? (
                      <button
                        type="button"
                        onClick={() => startFractionChallenge(fractionChallengeIdx + 1)}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        Próximo desafio
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinishChallenges}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        Concluir desafio
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* MODO 2: MATERIAL DOURADO (BASE 10) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {goldMode === 'exemplo'
                    ? 'Exemplo Guiado: Número 135 no Material Dourado'
                    : 'Mesa do Material Dourado (Sistema Decimal)'}
                </h2>
                <p className="text-xs text-slate-500">
                  Reagrupamento automático: 10 unidades viram 1 dezena · 10 dezenas viram 1 centena.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHundreds(0);
                  setTens(0);
                  setOnes(0);
                  setGoldCheckState('idle');
                  setGoldFeedback('');
                  setRegroupMessage('');
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Zerar Mesa
              </button>
            </div>

            {regroupMessage && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950"
              >
                {regroupMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-h-[210px]">
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-bold text-amber-950">
                  <span>Centenas (100)</span>
                  <span className="font-mono tabular-nums">{hundreds}</span>
                </div>
                <div className="my-3 flex flex-wrap gap-2 items-center justify-center min-h-[96px]">
                  {hundreds === 0 ? (
                    <span className="text-xs text-amber-800/60">Nenhuma placa</span>
                  ) : (
                    Array.from({ length: hundreds }).map((_, i) => (
                      <div
                        key={i}
                        title="1 Centena = 100 unidades"
                        className="w-12 h-12 rounded-md bg-amber-400 border-2 border-amber-700 grid grid-cols-5 grid-rows-5 overflow-hidden shadow-xs"
                      >
                        {Array.from({ length: 25 }).map((__, cell) => (
                          <span key={cell} className="border-[0.5px] border-amber-600/50" />
                        ))}
                      </div>
                    ))
                  )}
                </div>
                <p className="text-center font-mono tabular-nums text-xs font-semibold text-amber-900">
                  = {hundreds * 100}
                </p>
              </div>

              <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-bold text-sky-950">
                  <span>Dezenas (10)</span>
                  <span className="font-mono tabular-nums">{tens}</span>
                </div>
                <div className="my-3 flex flex-wrap gap-1.5 items-end justify-center min-h-[96px]">
                  {tens === 0 ? (
                    <span className="text-xs text-sky-800/60">Nenhuma barra</span>
                  ) : (
                    Array.from({ length: tens }).map((_, i) => (
                      <div
                        key={i}
                        title="1 Dezena = 10 unidades"
                        className="w-3.5 h-16 rounded-xs bg-sky-400 border border-sky-700 grid grid-rows-5 overflow-hidden shadow-xs"
                      >
                        {Array.from({ length: 5 }).map((__, cell) => (
                          <span key={cell} className="border-b border-sky-700/40 last:border-b-0" />
                        ))}
                      </div>
                    ))
                  )}
                </div>
                <p className="text-center font-mono tabular-nums text-xs font-semibold text-sky-900">
                  = {tens * 10}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-950">
                  <span>Unidades (1)</span>
                  <span className="font-mono tabular-nums">{ones}</span>
                </div>
                <div className="my-3 flex flex-wrap gap-1.5 items-center justify-center min-h-[96px]">
                  {ones === 0 ? (
                    <span className="text-xs text-emerald-800/60">Nenhum cubinho</span>
                  ) : (
                    Array.from({ length: ones }).map((_, i) => (
                      <div
                        key={i}
                        title="1 Unidade"
                        className="w-5 h-5 rounded-xs bg-emerald-500 border border-emerald-800 shadow-xs"
                      />
                    ))
                  )}
                </div>
                <p className="text-center font-mono tabular-nums text-xs font-semibold text-emerald-900">
                  = {ones}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs text-slate-400">Decomposição do número</p>
                <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-amber-300">
                  {hundreds * 100} + {tens * 10} + {ones} ={' '}
                  <span className="text-white text-xl">{goldTotal}</span>
                </p>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-200 capitalize">
                Por extenso: {numberToPortugueseWords(goldTotal)}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
              <h3 className="font-display text-base font-bold text-slate-900">
                Adicionar ou Retirar Peças
              </h3>

              {[
                {
                  key: 'hundreds' as const,
                  label: 'Centenas (+100)',
                  value: hundreds,
                  color: 'text-amber-900',
                  btnClass: 'bg-amber-600 hover:bg-amber-700 text-white',
                },
                {
                  key: 'tens' as const,
                  label: 'Dezenas (+10)',
                  value: tens,
                  color: 'text-sky-900',
                  btnClass: 'bg-sky-700 hover:bg-sky-800 text-white',
                },
                {
                  key: 'ones' as const,
                  label: 'Unidades (+1)',
                  value: ones,
                  color: 'text-emerald-900',
                  btnClass: 'bg-emerald-700 hover:bg-emerald-800 text-white',
                },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                >
                  <span className={`text-xs sm:text-sm font-bold ${row.color}`}>{row.label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAdjustGold(row.key, -1)}
                      aria-label={`Diminuir ${row.label}`}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono tabular-nums text-base font-bold text-slate-900 w-7 text-center">
                      {row.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdjustGold(row.key, 1)}
                      aria-label={`Aumentar ${row.label}`}
                      className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg transition-colors ${row.btnClass}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div
              className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                goldCheckState === 'correct'
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              {goldMode === 'exemplo' ? (
                <>
                  <p className="text-xs font-bold text-slate-700">Modo Exemplo Guiado</p>
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{goldFeedback}</p>
                  <button
                    type="button"
                    onClick={() => startGoldChallenge(0)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                  >
                    Começar desafio agora
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-900 inline-flex items-center gap-1.5">
                      <Grid2x2 className="w-4 h-4" />
                      <span>Desafio {goldChallengeIdx + 1} de {GOLD_CHALLENGES.length}</span>
                    </span>
                    <span className="text-xs text-slate-500">Mesa inicia zerada</span>
                  </div>

                  <p className="font-display text-base font-bold text-slate-900">
                    Monte o número{' '}
                    <span className="font-mono tabular-nums text-blue-700">
                      {activeGoldChallenge.target}
                    </span>{' '}
                    usando o Material Dourado!
                  </p>

                  <div aria-live="polite">
                    {goldFeedback ? (
                      <p
                        className={`text-xs font-semibold leading-relaxed ${
                          goldCheckState === 'correct' ? 'text-emerald-800' : 'text-rose-700'
                        }`}
                      >
                        {goldFeedback}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-600">
                        Adicione centenas, dezenas e unidades e clique em Conferir resposta.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {goldCheckState !== 'correct' ? (
                      <button
                        type="button"
                        onClick={handleCheckGold}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800"
                      >
                        Conferir resposta
                      </button>
                    ) : !isLastGoldChallenge ? (
                      <button
                        type="button"
                        onClick={() => startGoldChallenge(goldChallengeIdx + 1)}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        Próximo desafio
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinishChallenges}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        Concluir desafio
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Etapa final da Missão de Matemática aberta dentro da própria atividade */}
      {finalQuizOpen && mathMission && (
        <section
          aria-live="polite"
          className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/60 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-emerald-900 font-display text-lg font-bold">
            <Award className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>Etapa Final da Missão: {mathMission.title}</span>
          </div>

          {isMathMissionCompleted || finalQuizStatus === 'correct' ? (
            <div className="rounded-xl bg-white border border-emerald-200 p-4 text-sm text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Missão concluída com sucesso!</p>
                <p className="mt-1 text-xs sm:text-sm text-slate-700">{mathMission.quizExplanation}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-900">{mathMission.quizQuestion}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {mathMission.quizOptions.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setFinalQuizChoice(idx);
                      setFinalQuizStatus('idle');
                    }}
                    className={`min-h-[46px] text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold ${
                      finalQuizChoice === idx
                        ? 'border-blue-700 bg-blue-50 text-blue-950'
                        : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {finalQuizStatus === 'wrong' && (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  Quase lá! Lembre de quantas fatias foram comidas em relação ao total de 4 fatias.
                </p>
              )}
              <button
                type="button"
                disabled={finalQuizChoice === null}
                onClick={handleSubmitFinalQuiz}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 disabled:bg-slate-300"
              >
                Concluir Missão (+{mathMission.starsReward} estrelas)
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
