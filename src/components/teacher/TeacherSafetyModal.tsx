import React, { useState } from 'react';
import { Lock, RotateCcw, Shield, ShieldCheck, Unlock, X } from 'lucide-react';
import { EDUCATIONAL_SITES } from '../../data/safeFilter';
import { BlockLogEntry, FilterStrictness } from '../../types/browser';

interface TeacherSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  strictness: FilterStrictness;
  onChangeStrictness: (level: FilterStrictness) => void;
  allowedDomains: string[];
  onToggleDomain: (domain: string) => void;
  blockLogs: BlockLogEntry[];
  onResetSession: () => void;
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
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinAnswer, setPinAnswer] = useState('');
  const [pinError, setPinError] = useState(false);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-panel-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-blue-700" />
            <div>
              <h2 id="teacher-panel-title" className="font-display text-lg font-bold text-slate-900">
                Painel Pedagógico & Segurança Digital
              </h2>
              <p className="text-xs text-slate-500">
                Controle Escolar · Conformidade LGPD & Proteção Infantil
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setUnlocked(false);
              setPinAnswer('');
              onClose();
            }}
            aria-label="Fechar painel do professor"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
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
                Para manter os alunos focados nas missões, resolva a conta para abrir as configurações:
              </p>
              <p className="mt-4 font-display text-xl font-bold text-slate-900 tabular-nums">
                Quanto é 8 + 7 ?
              </p>
              <div className="mt-3 flex gap-2 justify-center">
                <input
                  type="number"
                  inputMode="numeric"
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
                <p className="mt-2 text-xs font-medium text-rose-700">
                  Resposta incorreta. Dica: 8 + 7 = 15.
                </p>
              )}
            </form>
          ) : (
            <div className="space-y-6">
              {/* LGPD & Proteção de Dados Educacionais */}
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
                    <strong>Execução Local e Efêmera:</strong> Missões, estrelas e bloqueios ficam apenas na sessão do aparelho escolar, sem cookies de rastreamento ou anúncios.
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

              {/* Log Anonimizado de Bloqueios */}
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

              {/* Troca de Turma / Limpar Sessão */}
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
          )}
        </div>
      </div>
    </div>
  );
};
