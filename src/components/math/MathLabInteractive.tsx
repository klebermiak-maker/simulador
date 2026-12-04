import React, { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Grid2x2,
  Minus,
  PieChart,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';

interface MathLabInteractiveProps {
  onCompletePractice: (mode: 'fracoes' | 'material-dourado') => void;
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
}) => {
  const [activeTab, setActiveTab] = useState<'fracoes' | 'material-dourado'>('fracoes');

  // Estado 1: Pizzaria das Frações
  const [denominator, setDenominator] = useState<number>(4);
  const [selectedSlices, setSelectedSlices] = useState<number[]>([0, 1]);
  const [fractionChallengeIdx, setFractionChallengeIdx] = useState<number>(0);

  // Estado 2: Material Dourado (Centenas, Dezenas, Unidades)
  const [hundreds, setHundreds] = useState<number>(1);
  const [tens, setTens] = useState<number>(2);
  const [ones, setOnes] = useState<number>(4);
  const [goldChallengeIdx, setGoldChallengeIdx] = useState<number>(0);

  const numerator = selectedSlices.length;
  const fractionRatio = numerator / denominator;
  const fractionPercent = Math.round(fractionRatio * 100);
  const activeFractionChallenge = FRACTION_CHALLENGES[fractionChallengeIdx];
  const fractionChallengeSolved =
    Math.abs(fractionRatio - activeFractionChallenge.targetRatio) < 0.001;

  const goldTotal = hundreds * 100 + tens * 10 + ones;
  const activeGoldChallenge = GOLD_CHALLENGES[goldChallengeIdx];
  const goldChallengeSolved = goldTotal === activeGoldChallenge.target;

  const handleChangeDenominator = (nextDen: number) => {
    setDenominator(nextDen);
    const keepCount = Math.min(selectedSlices.length, nextDen);
    setSelectedSlices(Array.from({ length: keepCount }, (_, i) => i));
    onCompletePractice('fracoes');
  };

  const handleToggleSlice = (idx: number) => {
    setSelectedSlices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
    onCompletePractice('fracoes');
  };

  const handleAdjustGold = (unit: 'hundreds' | 'tens' | 'ones', delta: number) => {
    let total = goldTotal;
    if (unit === 'hundreds') total += delta * 100;
    if (unit === 'tens') total += delta * 10;
    if (unit === 'ones') total += delta;
    total = Math.max(0, Math.min(599, total));

    setHundreds(Math.floor(total / 100));
    setTens(Math.floor((total % 100) / 10));
    setOnes(total % 10);
    onCompletePractice('material-dourado');
  };

  // Helper SVG para desenhar cada fatia circular da fração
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
      {/* Seletor de Atividade (Segmented Control limpo) */}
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

        <span className="text-xs text-slate-500">
          Toque nas peças para experimentar · Ensino Fundamental 1
        </span>
      </div>

      {/* MODO 1: FÁBRICA DE FRAÇÕES */}
      {activeTab === 'fracoes' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Palco Interativo (Esquerda / Topo) */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Toque nas fatias para montar a fração
                </h2>
                <p className="text-xs text-slate-500">
                  Cada fatia representa <span className="font-mono font-semibold">1/{denominator}</span> do inteiro.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlices([])}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpar
              </button>
            </div>

            {/* Visualizador Duplo: Pizza Circular + Barra de Fração */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
              <svg
                viewBox="0 0 240 240"
                className="w-56 h-56 sm:w-64 sm:h-64 shrink-0"
                role="group"
                aria-label={`Pizza dividida em ${denominator} fatias iguais com ${numerator} selecionadas`}
              >
                {/* Borda dourada da massa */}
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

              {/* Leitura Matemática da Fração */}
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

            {/* Barra Retangular Sincronizada */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Barra de Fração (mesma quantidade)</span>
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

          {/* Controles e Desafio Prático (Direita) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  1. Denominador (em quantas partes dividir)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  O número de baixo mostra em quantos pedaços iguais o inteiro foi cortado.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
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
                <p className="mt-0.5 text-xs text-slate-600">
                  O número de cima conta quantas fatias estão pintadas de azul.
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    disabled={numerator <= 0}
                    onClick={() => {
                      setSelectedSlices((prev) => prev.slice(0, -1));
                      onCompletePractice('fracoes');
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
                        onCompletePractice('fracoes');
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

            {/* Desafio Interativo de Fração */}
            <div
              className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                fractionChallengeSolved
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-800 inline-flex items-center gap-1.5">
                  <Calculator className="w-4 h-4" />
                  <span>Desafio {fractionChallengeIdx + 1} de {FRACTION_CHALLENGES.length}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFractionChallengeIdx((i) => (i + 1) % FRACTION_CHALLENGES.length)
                  }
                  className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Próximo
                </button>
              </div>

              <p className="font-display text-base font-bold text-slate-900">
                {activeFractionChallenge.prompt}
              </p>

              {fractionChallengeSolved ? (
                <div className="flex items-start gap-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Parabéns! Você montou {numerator}/{denominator} corretamente. Clique em Próximo para outro desafio!
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-600">Dica: {activeFractionChallenge.hint}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* MODO 2: MATERIAL DOURADO (BASE 10) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Mesa Visual do Material Dourado */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Mesa do Material Dourado (Sistema Decimal)
                </h2>
                <p className="text-xs text-slate-500">
                  10 cubinhos viram 1 barra de dezena · 10 barras viram 1 placa de centena.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHundreds(0);
                  setTens(0);
                  setOnes(0);
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Zerar Mesa
              </button>
            </div>

            {/* Blocos de Centenas, Dezenas e Unidades */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-h-[210px]">
              {/* Centenas (Placas 10x10) */}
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

              {/* Dezenas (Barras de 10) */}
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

              {/* Unidades (Cubinhos de 1) */}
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

            {/* Decomposição numérica sincronizada */}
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

          {/* Controles + Desafio de Montar o Número */}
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

            {/* Desafio Interativo de Valor Posicional */}
            <div
              className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                goldChallengeSolved
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-900 inline-flex items-center gap-1.5">
                  <Grid2x2 className="w-4 h-4" />
                  <span>Desafio {goldChallengeIdx + 1} de {GOLD_CHALLENGES.length}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setGoldChallengeIdx((i) => (i + 1) % GOLD_CHALLENGES.length)}
                  className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Outro Número
                </button>
              </div>

              <p className="font-display text-base font-bold text-slate-900">
                Monte o número{' '}
                <span className="font-mono tabular-nums text-blue-700">
                  {activeGoldChallenge.target}
                </span>{' '}
                usando o Material Dourado!
              </p>

              {goldChallengeSolved ? (
                <div className="flex items-start gap-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Acertou em cheio! {activeGoldChallenge.target} = {hundreds * 100} + {tens * 10}{' '}
                    + {ones}. Tente o próximo número!
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-600">Dica: {activeGoldChallenge.hint}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
