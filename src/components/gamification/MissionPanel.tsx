import React, { useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { MISSIONS_DATA } from '../../data/safeFilter';
import { MissionDefinition } from '../../types/browser';
import { MissionJourneyMap } from './MissionJourneyMap';

interface MissionPanelProps {
  completedStepIds: string[];
  completedMissionIds: string[];
  stars: number;
  onNavigateToUrl: (url: string) => void;
  onCompleteQuiz: (mission: MissionDefinition) => void;
  onCloseMobile?: () => void;
}

export const MissionPanel: React.FC<MissionPanelProps> = ({
  completedStepIds,
  completedMissionIds,
  stars,
  onNavigateToUrl,
  onCompleteQuiz,
  onCloseMobile,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const missionRefs = useRef<Record<string, HTMLElement | null>>({});

  const level = Math.floor(stars / 40) + 1;
  const levelName =
    level >= 4
      ? 'Guardião da Ciência'
      : level === 3
        ? 'Cientista Curioso'
        : level === 2
          ? 'Detetive Digital'
          : 'Explorador Iniciante';

  const handleSelectMissionNode = (missionId: string) => {
    setActiveMissionId(missionId);
    const cardEl = missionRefs.current[missionId];
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSubmitQuiz = (mission: MissionDefinition) => {
    const choice = selectedAnswers[mission.id];
    if (choice === undefined) return;
    if (choice === mission.correctOptionIndex) {
      setQuizFeedback((prev) => ({ ...prev, [mission.id]: 'correct' }));
      onCompleteQuiz(mission);
    } else {
      setQuizFeedback((prev) => ({ ...prev, [mission.id]: 'wrong' }));
    }
  };

  return (
    <aside className="flex flex-col h-full bg-white border-l border-slate-200 text-slate-900">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">Diário de Missões</h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {levelName} · Nível <span className="font-mono tabular-nums font-semibold">{level}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span className="font-mono tabular-nums text-sm font-bold text-amber-900">{stars}</span>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar diário de missões"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Mapa de Missões com Ícones Conectados */}
      <MissionJourneyMap
        missions={MISSIONS_DATA}
        completedStepIds={completedStepIds}
        completedMissionIds={completedMissionIds}
        activeMissionId={activeMissionId}
        onSelectMission={handleSelectMissionNode}
      />

      {/* Lista de Missões */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {MISSIONS_DATA.map((mission) => {
          const isCompleted = completedMissionIds.includes(mission.id);
          const isFocused = activeMissionId === mission.id;
          const preQuizSteps = mission.steps.slice(0, 2);
          const readyForQuiz = preQuizSteps.every((s) => completedStepIds.includes(s.id));
          const feedback = quizFeedback[mission.id];

          return (
            <section
              key={mission.id}
              ref={(el) => {
                missionRefs.current[mission.id] = el;
              }}
              className={`rounded-xl border p-4 transition-colors ${
                isCompleted
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : isFocused
                    ? 'border-blue-500 bg-blue-50/30 ring-2 ring-blue-100'
                    : 'border-slate-200 bg-white'
              }`}
            >
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                <span>{mission.subject}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{mission.bnccCode}</span>
              </div>

              <div className="mt-1 flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                  {mission.title}
                </h3>
                {isCompleted && <Award className="w-5 h-5 text-emerald-600 shrink-0" />}
              </div>

              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{mission.description}</p>

              {/* Passos */}
              <ul className="mt-3 space-y-2">
                {mission.steps.map((step) => {
                  const done = completedStepIds.includes(step.id);
                  return (
                    <li key={step.id} className="flex items-start gap-2 text-xs">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                      )}
                      <span className={done ? 'text-slate-800 font-medium' : 'text-slate-600'}>
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {!isCompleted && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateToUrl(mission.targetUrl);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className="w-full min-h-[40px] rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors px-3 py-2 whitespace-nowrap"
                  >
                    Abrir Site da Missão
                  </button>
                </div>
              )}

              {/* Quiz da Missão */}
              {readyForQuiz && !isCompleted && (
                <div className="mt-3 pt-3 border-t border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Desafio Final (+{mission.starsReward} estrelas)</span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-slate-800">{mission.quizQuestion}</p>

                  <div className="mt-2 space-y-1.5">
                    {mission.quizOptions.map((option, idx) => {
                      const checked = selectedAnswers[mission.id] === idx;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [mission.id]: idx }))
                          }
                          className={`w-full min-h-[40px] text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                            checked
                              ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {feedback === 'wrong' && (
                    <p className="mt-2 text-xs font-medium text-rose-700">
                      Quase lá! Observe o simulador mais um pouco e tente outra resposta.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSubmitQuiz(mission)}
                    disabled={selectedAnswers[mission.id] === undefined}
                    className="mt-2.5 w-full min-h-[40px] rounded-lg bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    Confirmar Resposta
                  </button>
                </div>
              )}

              {isCompleted && (
                <div className="mt-3 pt-3 border-t border-emerald-200 text-xs text-emerald-800">
                  <strong>Concluída!</strong> {mission.quizExplanation}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
};
