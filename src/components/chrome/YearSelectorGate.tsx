import React, { useEffect, useRef } from 'react';
import { Award, GraduationCap, Moon, ShieldCheck, Star, Sun, Volume2 } from 'lucide-react';
import { SchoolYear } from '../../types/browser';
import { COMPUTING_MISSIONS, getMissionsByYear } from '../../data/computingCurriculum';
import { speakPtBr } from '../../utils/speechPtBr';
import { playTone } from '../../utils/soundEffects';

interface YearSelectorGateProps {
  completedComputingIds: string[];
  starsByYear: Record<SchoolYear, number>;
  muted: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectYear: (year: SchoolYear) => void;
  onOpenTeacherMode: () => void;
}

const YEAR_OPTIONS: {
  year: SchoolYear;
  label: string;
  helper: string;
  accent: string;
}[] = [
  {
    year: 1,
    label: '1º ano',
    helper: 'Ordem dos passos, códigos e segurança',
    accent: 'border-sky-300 bg-sky-50/70 hover:bg-sky-100 text-sky-950',
  },
  {
    year: 2,
    label: '2º ano',
    helper: 'Repetições, peças, programas e cuidados',
    accent: 'border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-950',
  },
  {
    year: 3,
    label: '3º ano',
    helper: 'Lógica, votação, busca e criação digital',
    accent: 'border-amber-300 bg-amber-50/70 hover:bg-amber-100 text-amber-950',
  },
  {
    year: 4,
    label: '4º ano',
    helper: 'Matrizes, catálogo, RGB, slides e fontes',
    accent: 'border-indigo-300 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-950',
  },
  {
    year: 5,
    label: '5º ano',
    helper: 'Listas, grafos, lógica E/OU, SO e cidadania',
    accent: 'border-rose-300 bg-rose-50/70 hover:bg-rose-100 text-rose-950',
  },
];

export const YearSelectorGate: React.FC<YearSelectorGateProps> = ({
  completedComputingIds,
  starsByYear,
  muted,
  darkMode,
  onToggleDarkMode,
  onSelectYear,
  onOpenTeacherMode,
}) => {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const readIntro = () => {
    speakPtBr(
      'Bem-vindo ao Chrome Kids Escola! Escolha seu ano escolar tocando em um dos cinco botões: primeiro ano, segundo ano, terceiro ano, quarto ano ou quinto ano.'
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <a
        href="#year-selector-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-blue-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Ir para o conteúdo
      </a>

      {/* Barra superior discreta */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-slate-900 leading-tight">
              Chrome Kids Escola
            </p>
            <p className="text-xs text-slate-600">
              Acesso público · Sem cadastro e sem coleta de dados pessoais
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            aria-label={
              darkMode
                ? 'Tema escuro ativado. Toque para mudar para o tema claro'
                : 'Tema claro ativado. Toque para mudar para o tema escuro'
            }
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-700 shrink-0" />
            )}
            <span>{darkMode ? 'Tema Claro' : 'Tema Escuro'}</span>
          </button>

          <button
            type="button"
            onClick={readIntro}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 text-xs sm:text-sm font-bold hover:bg-blue-100 transition-colors"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Ouvir instrução</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTone('click', muted);
              onOpenTeacherMode();
            }}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>Modo Professor</span>
          </button>
        </div>
      </header>

      {/* Conteúdo principal centralizado */}
      <main
        id="year-selector-main"
        tabIndex={-1}
        className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 outline-none"
      >
        <div className="w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Ensino Fundamental I · BNCC Computação
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-2xl sm:text-4xl font-bold text-slate-900 outline-none"
            >
              Escolha seu ano escolar
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Toque no seu ano para abrir diretamente os seus desafios. Você não precisa digitar nome nem senha.
            </p>
          </div>

          {/* 5 botões grandes para 1º ao 5º ano */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5"
            role="group"
            aria-label="Selecionar ano escolar do 1º ao 5º ano"
          >
            {YEAR_OPTIONS.map((opt) => {
              const yearMissions = getMissionsByYear(opt.year);
              const doneCount = yearMissions.filter((m) =>
                completedComputingIds.includes(m.id)
              ).length;
              const yearStars = starsByYear[opt.year] ?? 0;

              return (
                <button
                  key={opt.year}
                  type="button"
                  onClick={() => {
                    playTone('coin', muted);
                    onSelectYear(opt.year);
                  }}
                  className={`min-h-[148px] rounded-2xl border-2 p-4 text-left flex flex-col justify-between gap-3 transition-all shadow-xs focus-visible:outline-3 focus-visible:outline-blue-700 ${opt.accent}`}
                >
                  <div className="space-y-1">
                    <span className="font-display text-2xl font-bold block leading-tight">
                      {opt.label}
                    </span>
                    <span className="text-xs font-bold opacity-85 block">
                      {yearMissions.length} desafios
                    </span>
                  </div>

                  <p className="text-xs leading-snug opacity-90">{opt.helper}</p>

                  <div className="pt-2 border-t border-black/10 flex items-center justify-between text-[11px] font-bold">
                    <span className="tabular-nums">
                      {doneCount}/{yearMissions.length} feitos
                    </span>
                    {yearStars > 0 && (
                      <span className="inline-flex items-center gap-0.5 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600" />
                        {yearStars}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
            <span className="inline-flex items-center gap-2 font-medium">
              <Award className="w-4 h-4 text-blue-700 shrink-0" />
              <span>
                Ao trocar de ano depois, o progresso e as estrelas de cada ano continuam salvos neste aparelho.
              </span>
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              {COMPUTING_MISSIONS.length} desafios BNCC no total
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};
