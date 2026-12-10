import React, { useRef, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Cpu,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { COMPUTING_MISSIONS } from '../../data/computingCurriculum';
import { CREATIVE_MISSIONS } from '../../data/creativeMissions';
import { MISSIONS_DATA } from '../../data/safeFilter';
import { MissionDefinition } from '../../types/browser';
import {
  AvatarId,
  getStudentAvatar,
  renderAvatarIcon,
  STUDENT_AVATARS,
} from './avatars';
import { DigitalSafetyTipCard } from './DigitalSafetyTipCard';
import { MissionJourneyMap } from './MissionJourneyMap';

interface MissionPanelProps {
  completedStepIds: string[];
  completedMissionIds: string[];
  completedComputingIds: string[];
  completedCreativeIds: string[];
  stars: number;
  avatarId: AvatarId;
  onSelectAvatar: (avatarId: AvatarId) => void;
  onNavigateToUrl: (url: string) => void;
  onCompleteQuiz: (mission: MissionDefinition) => void;
  onCloseMobile?: () => void;
}

export const MissionPanel: React.FC<MissionPanelProps> = ({
  completedStepIds,
  completedMissionIds,
  completedComputingIds,
  completedCreativeIds,
  stars,
  avatarId,
  onSelectAvatar,
  onNavigateToUrl,
  onCompleteQuiz,
  onCloseMobile,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const missionRefs = useRef<Record<string, HTMLElement | null>>({});

  const currentAvatar = getStudentAvatar(avatarId);

  const level = Math.floor(stars / 40) + 1;
  const levelName =
    level >= 4
      ? 'Guardião da Ciência'
      : level === 3
        ? 'Cientista Curioso'
        : level === 2
          ? 'Detetive Digital'
          : 'Explorador Iniciante';

  const totalMissionsAll =
    MISSIONS_DATA.length + COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length;
  const totalCompletedAll =
    completedMissionIds.length + completedComputingIds.length + completedCreativeIds.length;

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
      {/* Header + Seletor de Avatar + Indicadores claros de Estrelas e Missões */}
      <div className="p-4 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setAvatarPickerOpen((prev) => !prev)}
              aria-expanded={avatarPickerOpen}
              aria-label={`Personagem atual: ${currentAvatar.name}. Toque para trocar de avatar`}
              className={`min-h-[44px] min-w-[44px] rounded-xl border-2 flex items-center justify-center transition-transform hover:scale-105 shrink-0 ${currentAvatar.bgClass} ${currentAvatar.textClass} ${currentAvatar.borderClass}`}
            >
              {renderAvatarIcon(avatarId, 'w-5 h-5')}
            </button>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                Diário de Missões
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                <span className="truncate font-medium">{currentAvatar.name}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">
                  Nível <span className="font-mono tabular-nums font-semibold">{level}</span>
                </span>
              </div>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar diário de missões"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Dois indicadores separados e sem ambiguidade */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-2 flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" />
            <span className="font-bold text-amber-950 tabular-nums">{stars} estrelas</span>
          </div>
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-bold text-emerald-950 tabular-nums">
              {totalCompletedAll} de {totalMissionsAll} concluídas
            </span>
          </div>
        </div>

        {/* Botão para abrir/fechar escolha do personagem */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-600 truncate">{levelName}</span>
          <button
            type="button"
            onClick={() => setAvatarPickerOpen((prev) => !prev)}
            className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Escolher Avatar</span>
            {avatarPickerOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Grade de Seleção de Personagem */}
        {avatarPickerOpen && (
          <div
            role="radiogroup"
            aria-label="Escolha seu personagem da jornada"
            className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2"
          >
            {STUDENT_AVATARS.map((item) => {
              const selected = item.id === avatarId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelectAvatar(item.id);
                    setAvatarPickerOpen(false);
                  }}
                  className={`relative min-h-[60px] p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                    selected
                      ? `${item.bgClass} ${item.borderClass} ${item.textClass} ring-2 ring-blue-500`
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blue-700 text-white flex items-center justify-center"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  {renderAvatarIcon(item.id, 'w-5 h-5')}
                  <span className="text-[11px] font-semibold leading-none">{item.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Mapa de Missões com Ícones Conectados */}
      <MissionJourneyMap
        missions={MISSIONS_DATA}
        completedStepIds={completedStepIds}
        completedMissionIds={completedMissionIds}
        activeMissionId={activeMissionId}
        avatarId={avatarId}
        onSelectMission={handleSelectMissionNode}
      />

      {/* Lista de Missões + Atalho Trilhas de Computação + Dica de Segurança */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Acesso rápido às Trilhas de Computação */}
        <section className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-blue-950 inline-flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-blue-700" />
              <span>Trilhas de Computação (1º ao 5º Ano)</span>
            </span>
            <span className="font-mono tabular-nums font-bold text-blue-900">
              {completedComputingIds.length + completedCreativeIds.length}/
              {COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigateToUrl('https://computacao.escola/trilhas');
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full min-h-[44px] rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors px-3 py-2"
          >
            Abrir Missões de Computação
          </button>
        </section>

        {/* Novas 4 Missões Criativas: Estúdio SVG & Cine Kids IA */}
        <section className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-indigo-950">Estúdio SVG & Cine Kids IA</span>
            <span className="font-mono tabular-nums font-bold text-indigo-900">
              {completedCreativeIds.length}/{CREATIVE_MISSIONS.length}
            </span>
          </div>
          <div className="space-y-2">
            {CREATIVE_MISSIONS.map((cm) => {
              const done = completedCreativeIds.includes(cm.id);
              return (
                <div
                  key={cm.id}
                  className={`rounded-lg border p-2.5 text-xs space-y-1.5 ${
                    done
                      ? 'border-emerald-200 bg-emerald-50/60'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-bold text-slate-900">{cm.tag}</span>
                    {done ? (
                      <span className="text-emerald-700 font-bold">✓ Concluída</span>
                    ) : (
                      <span className="font-mono text-amber-700 font-bold">+{cm.starsReward}★</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-700 leading-snug">{cm.description}</p>
                  {!done && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateToUrl(cm.targetUrl);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className="w-full min-h-[38px] rounded-lg bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-700 transition-colors"
                    >
                      {cm.tool === 'estudio-svg' ? 'Abrir Estúdio SVG' : 'Abrir Cine Kids IA'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <DigitalSafetyTipCard />

        <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
          <span className="font-bold text-slate-800">Laboratórios Temáticos</span>
          <span className="font-mono tabular-nums">
            {completedMissionIds.length} de {MISSIONS_DATA.length} concluídas
          </span>
        </div>

        {MISSIONS_DATA.map((mission) => {
          const isCompleted = completedMissionIds.includes(mission.id);
          const isFocused = activeMissionId === mission.id;
          const preQuizSteps = mission.steps.slice(0, 2);
          const hasAnyStep = mission.steps.some((s) => completedStepIds.includes(s.id));
          const readyForQuiz = preQuizSteps.every((s) => completedStepIds.includes(s.id));
          const feedback = quizFeedback[mission.id];

          const statusLabel = isCompleted
            ? 'Concluída'
            : hasAnyStep
              ? 'Em andamento'
              : 'Disponível';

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
              <div className="text-xs text-slate-500 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span>{mission.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{mission.bnccCode}</span>
                </div>
                <span
                  className={`font-semibold ${
                    isCompleted
                      ? 'text-emerald-800'
                      : hasAnyStep
                        ? 'text-blue-800'
                        : 'text-slate-600'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="mt-1 flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                  {mission.title}
                </h3>
                {isCompleted && <Award className="w-5 h-5 text-emerald-600 shrink-0" />}
              </div>

              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{mission.description}</p>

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
                    <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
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
