import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Lock, RotateCcw, Shield, ShieldCheck, Unlock, X } from 'lucide-react';
import {
  COMPUTING_MISSIONS,
  getAxisLabel,
  getStageSkillSummary,
  SCHOOL_YEARS,
} from '../../data/computingCurriculum';
import { EDUCATIONAL_SITES, MISSIONS_DATA } from '../../data/safeFilter';
import { BlockLogEntry, FilterStrictness, SchoolYear } from '../../types/browser';

interface TeacherSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  strictness: FilterStrictness;
  onChangeStrictness: (level: FilterStrictness) => void;
  allowedDomains: string[];
  onToggleDomain: (domain: string) => void;
  blockLogs: BlockLogEntry[];
  onResetSession: () => void;
  completedComputingIds: string[];
  startedComputingIds: string[];
  completedClassicMissionIds: string[];
}

export const TeacherSafetyModal: React.FC<TeacherSafetyModalProps> = ({
  isOpen,
  onClose,
  strictness,
  onChangeStrictness,
  allowedDomains,
  onToggleDomain,
  blockLogs,
  onResetSession,
  completedComputingIds,
  startedComputingIds,
  completedClassicMissionIds,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinAnswer, setPinAnswer] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<'seguranca' | 'bncc'>('seguranca');
  const [yearFilter, setYearFilter] = useState<SchoolYear | 'todos'>('todos');

  const modalContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const handleClose = () => {
    setUnlocked(false);
    setPinAnswer('');
    setPinError(false);
    onClose();
  };

  // Acessibilidade: mover foco para dentro ao abrir, prender Tab/Shift+Tab, fechar com Esc e restaurar foco ao fechar
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const focusTimer = window.setTimeout(() => {
      const container = modalContainerRef.current;
      if (!container) return;
      const firstFocusable = container.querySelector<HTMLElement>(
        'input, button, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      (firstFocusable || closeButtonRef.current)?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab') {
        const container = modalContainerRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinAnswer.trim() === '15') {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const stageSkillSummary = getStageSkillSummary();
  const filteredMissions =
    yearFilter === 'todos'
      ? COMPUTING_MISSIONS
      : COMPUTING_MISSIONS.filter((m) => m.year === yearFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-panel-title"
    >
      <div
        ref={modalContainerRef}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
      >
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-blue-700 shrink-0" />
            <div>
              <h2 id="teacher-panel-title" className="font-display text-lg font-bold text-slate-900">
                Modo Professor — Painel Pedagógico & Segurança
              </h2>
              <p className="text-xs text-slate-600">
                BNCC Computação (41 missões + 9 habilidades de etapa) · Conformidade LGPD
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Fechar painel do professor"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="max-w-sm mx-auto py-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                Verificação para Professores e Responsáveis
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Para manter os alunos focados nas missões, resolva a conta para abrir as configurações e o mapa BNCC:
              </p>
              <p className="mt-4 font-display text-xl font-bold text-slate-900 tabular-nums">
                Quanto é 8 + 7 ?
              </p>
              <div className="mt-3 flex gap-2 justify-center">
                <input
                  type="number"
                  inputMode="numeric"
                  aria-label="Resposta da conta 8 mais 7"
                  value={pinAnswer}
                  onChange={(e) => {
                    setPinAnswer(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="Resposta"
                  className="w-32 min-h-[44px] rounded-lg border border-slate-300 px-3 text-center text-base font-mono tabular-nums"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Unlock className="w-4 h-4" />
                  Entrar
                </button>
              </div>
              {pinError && (
                <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">
                  Resposta incorreta. Dica: 8 + 7 = 15.
                </p>
              )}
              <p className="mt-4 text-xs text-slate-500">
                Dica de teclado: pressione Esc a qualquer momento para fechar esta janela.
              </p>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Abas do Modo Professor */}
              <div
                role="tablist"
                aria-label="Seções do Modo Professor"
                className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'seguranca'}
                  onClick={() => setActiveTab('seguranca')}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
                    activeTab === 'seguranca'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Segurança & Portais</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'bncc'}
                  onClick={() => setActiveTab('bncc')}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${
                    activeTab === 'bncc'
                      ? 'bg-white text-blue-900 shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Mapa Pedagógico BNCC (41 Missões)</span>
                </button>
              </div>

              {activeTab === 'seguranca' ? (
                <div className="space-y-6">
                  {/* LGPD */}
                  <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="flex items-center gap-2 text-emerald-900 font-display font-bold text-sm">
                      <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>Conformidade LGPD (Art. 14) e Segurança Escolar</span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      <li>
                        <strong>Zero Coleta de Dados Pessoais:</strong> Não solicitamos nome, idade, CPF, e-mail ou login de estudantes.
                      </li>
                      <li>
                        <strong>Execução Local:</strong> Missões, estrelas e bloqueios ficam salvos apenas no aparelho escolar, sem cookies de rastreamento ou anúncios.
                      </li>
                      <li>
                        <strong>Tráfego Fechado:</strong> Domínios externos desconhecidos e downloads executáveis são interceptados localmente antes de qualquer requisição.
                      </li>
                    </ul>
                  </section>

                  {/* Rigor do Filtro */}
                  <section>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Nível do Escudo SafeSearch
                    </h3>
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onChangeStrictness('estrito')}
                        className={`min-h-[48px] p-3 rounded-xl border text-left transition-colors ${
                          strictness === 'estrito'
                            ? 'border-blue-700 bg-blue-50 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-sm font-bold">Fundamental 1 Estrito (Recomendado)</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Bloqueia todos os endereços fora da lista segura da escola e termos impróprios.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeStrictness('guiado')}
                        className={`min-h-[48px] p-3 rounded-xl border text-left transition-colors ${
                          strictness === 'guiado'
                            ? 'border-blue-700 bg-blue-50 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-sm font-bold">Busca Guiada</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Permite pesquisar temas escolares com filtragem de termos impróprios e links suspeitos.
                        </p>
                      </button>
                    </div>
                  </section>

                  {/* Portais Educativos Liberados */}
                  <section>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Portais Educativos Liberados para a Turma
                    </h3>
                    <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
                      {EDUCATIONAL_SITES.map((site) => {
                        const enabled = allowedDomains.includes(site.domain);
                        return (
                          <label
                            key={site.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">{site.title}</p>
                              <p className="text-xs font-mono text-slate-500 truncate">{site.domain}</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={() => onToggleDomain(site.domain)}
                              className="w-5 h-5 accent-blue-700 shrink-0 cursor-pointer"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </section>

                  {/* Log Anonimizado */}
                  <section>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Alertas Recentes do Escudo (Anonimizados)
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-500">
                        {blockLogs.length} registros
                      </span>
                    </div>
                    {blockLogs.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-500 rounded-lg border border-slate-200 p-3">
                        Nenhum bloqueio registrado nesta sessão.
                      </p>
                    ) : (
                      <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                        {blockLogs.map((entry) => (
                          <div key={entry.id} className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-800">{entry.reasonTitle}</span>
                              <span className="text-slate-400 mx-1.5">·</span>
                              <span className="font-mono text-slate-500">{entry.maskedPattern}</span>
                            </div>
                            <span className="font-mono tabular-nums text-slate-400 shrink-0">
                              {entry.timestamp}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Reiniciar Sessão */}
                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                      Vai passar o tablet ou computador para outro aluno?
                    </p>
                    <button
                      type="button"
                      onClick={onResetSession}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reiniciar Sessão da Turma
                    </button>
                  </div>
                </div>
              ) : (
                /* VISÃO PEDAGÓGICA BNCC (41 MISSÕES + 9 HABILIDADES DE ETAPA EF15CO) */
                <div className="space-y-6">
                  {/* Resumo das 9 Habilidades de Etapa (contagem única = 41 missões) */}
                  <section className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        Associação às 9 Habilidades de Etapa (EF15CO01 a EF15CO09)
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        Total único: {COMPUTING_MISSIONS.length} missões ({completedComputingIds.length} concluídas)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {stageSkillSummary.map(({ skill, missions }) => {
                        const doneCount = missions.filter((m) =>
                          completedComputingIds.includes(m.id)
                        ).length;
                        return (
                          <div
                            key={skill.code}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between font-mono font-bold text-blue-900">
                              <span>{skill.code}</span>
                              <span className="tabular-nums text-slate-700">
                                {doneCount}/{missions.length}
                              </span>
                            </div>
                            <p className="font-bold text-slate-900">{skill.title}</p>
                            <p className="text-[11px] font-mono text-slate-600 leading-snug">
                              {missions.map((m) => m.code).join(', ')}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Filtro por Ano Escolar */}
                  <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        Mapa Detalhado das 41 Missões de Computação
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setYearFilter('todos')}
                          className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border ${
                            yearFilter === 'todos'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          Todos (41)
                        </button>
                        {SCHOOL_YEARS.map((y) => (
                          <button
                            key={y.year}
                            type="button"
                            onClick={() => setYearFilter(y.year)}
                            className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold border ${
                              yearFilter === y.year
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'bg-white text-slate-700 border-slate-300'
                            }`}
                          >
                            {y.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {filteredMissions.map((m) => {
                        const status = completedComputingIds.includes(m.id)
                          ? 'Concluída'
                          : startedComputingIds.includes(m.id)
                            ? 'Em andamento'
                            : 'Disponível';
                        return (
                          <div
                            key={m.id}
                            className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono font-bold text-blue-900">
                                {m.year}º Ano · {getAxisLabel(m.axis)} · {m.code} ({m.stageSkill})
                              </span>
                              <span
                                className={`font-semibold ${
                                  status === 'Concluída'
                                    ? 'text-emerald-700'
                                    : status === 'Em andamento'
                                      ? 'text-blue-700'
                                      : 'text-slate-600'
                                }`}
                              >
                                {status}
                              </span>
                            </div>
                            <p className="font-bold text-slate-900">{m.title}</p>
                            <p className="text-slate-700">
                              <strong>Objetivo:</strong> {m.objectiveSimple}
                            </p>
                            <p className="text-slate-700">
                              <strong>Ação que demonstra aprendizagem:</strong> {m.learningAction}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Missões Clássicas do Simulador (Códigos BNCC Revisados) */}
                  <section className="space-y-2 pt-3 border-t border-slate-200">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Missões dos Laboratórios Temáticos ({completedClassicMissionIds.length} de {MISSIONS_DATA.length} concluídas)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {MISSIONS_DATA.map((m) => (
                        <div key={m.id} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                          <p className="font-bold text-slate-900">{m.title}</p>
                          <p className="font-mono text-slate-600">
                            {m.bnccCode} · {completedClassicMissionIds.includes(m.id) ? 'Concluída' : 'Disponível'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
