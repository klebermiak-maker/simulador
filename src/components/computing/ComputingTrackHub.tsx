import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  Globe,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  COMPUTING_AXES,
  COMPUTING_MISSIONS,
  getAxisLabel,
  getMissionsByYearAndAxis,
  getStageSkillByCode,
  SCHOOL_YEARS,
} from '../../data/computingCurriculum';
import { CREATIVE_MISSIONS } from '../../data/creativeMissions';
import { ComputingMission, MissionStatus, SchoolYear } from '../../types/browser';
import { stopSpeech } from '../../utils/speechPtBr';
import { ComputingIllustration } from './ComputingIllustration';
import { ComputingInteractiveActivity } from './ComputingInteractiveActivity';
import { SpeechControls } from './SpeechControls';

interface ComputingTrackHubProps {
  completedComputingIds: string[];
  startedComputingIds: string[];
  activityDoneIds: string[];
  completedCreativeIds?: string[];
  onStartMission: (missionId: string) => void;
  onCompleteActivity: (missionId: string) => void;
  onCompleteMission: (mission: ComputingMission) => void;
  onBackHome: () => void;
  onNavigateUrl?: (url: string) => void;
}

type RunnerStage = 'exemplo' | 'atividade' | 'desafio';

export const ComputingTrackHub: React.FC<ComputingTrackHubProps> = ({
  completedComputingIds,
  startedComputingIds,
  activityDoneIds,
  completedCreativeIds = [],
  onStartMission,
  onCompleteActivity,
  onCompleteMission,
  onBackHome,
  onNavigateUrl,
}) => {
  const [selectedYear, setSelectedYear] = useState<SchoolYear>(1);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [stage, setStage] = useState<RunnerStage>('exemplo');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [liveStatus, setLiveStatus] = useState('');

  const activeMission = useMemo(
    () => COMPUTING_MISSIONS.find((m) => m.id === activeMissionId) || null,
    [activeMissionId]
  );

  const getMissionStatus = (missionId: string): MissionStatus => {
    if (completedComputingIds.includes(missionId)) return 'concluida';
    if (startedComputingIds.includes(missionId) || activityDoneIds.includes(missionId)) {
      return 'em-andamento';
    }
    return 'disponivel';
  };

  const openMission = (mission: ComputingMission) => {
    stopSpeech();
    setActiveMissionId(mission.id);
    setStage('exemplo');
    setSelectedOption(null);
    setChallengeStatus(completedComputingIds.includes(mission.id) ? 'correct' : 'idle');
    setLiveStatus(`Missão ${mission.code} aberta: ${mission.title}`);
    onStartMission(mission.id);
  };

  const closeMission = () => {
    stopSpeech();
    setActiveMissionId(null);
    setLiveStatus('Voltou para a lista de missões de Computação.');
  };

  const yearMissions = useMemo(
    () => COMPUTING_MISSIONS.filter((m) => m.year === selectedYear),
    [selectedYear]
  );
  const yearCompletedCount = yearMissions.filter((m) =>
    completedComputingIds.includes(m.id)
  ).length;

  // ============================================================================
  // VISÃO INTERNA DE UMA MISSÃO (1. Exemplo -> 2. Atividade -> 3. Desafio)
  // ============================================================================
  if (activeMission) {
    const isEarlyGrade = activeMission.year <= 2;
    const isActivityDone = activityDoneIds.includes(activeMission.id);
    const isCompleted = completedComputingIds.includes(activeMission.id);
    const stageSkill = getStageSkillByCode(activeMission.stageSkill);

    const handleCheckChallenge = () => {
      if (selectedOption === null) return;
      if (selectedOption === activeMission.challenge.correctIndex) {
        setChallengeStatus('correct');
        setLiveStatus(`Resposta correta! ${activeMission.challenge.explanation}`);
        onCompleteMission(activeMission);
      } else {
        setChallengeStatus('wrong');
        setLiveStatus('Resposta incorreta. Leia novamente a dica e tente outra alternativa.');
      }
    };

    const currentSpeechText =
      stage === 'exemplo'
        ? activeMission.guidedExample.speechText
        : stage === 'atividade'
          ? `${activeMission.title}. ${activeMission.interactiveTask.prompt}`
          : activeMission.challenge.speechText;

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        {/* Topo de navegação da missão */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={closeMission}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isEarlyGrade ? `VOLTAR AO ${activeMission.year}º ANO` : `Voltar ao ${activeMission.year}º Ano`}</span>
          </button>

          <div className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
            <span className="font-mono font-bold text-blue-800">{activeMission.code}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMission.year}º Ano</span>
            <span aria-hidden="true">·</span>
            <span>{getAxisLabel(activeMission.axis)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{stageSkill.code}</span>
          </div>
        </div>

        {/* Cabeçalho + Leitura em Voz pt-BR */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-600">
                Status:{' '}
                <strong className={isCompleted ? 'text-emerald-700' : 'text-blue-800'}>
                  {isCompleted ? 'Concluída' : 'Em andamento'}
                </strong>{' '}
                · Recompensa: <span className="font-mono tabular-nums">{activeMission.starsReward}</span> estrelas (concedidas uma vez)
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {activeMission.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isEarlyGrade ? activeMission.objectiveSimple.toUpperCase() : activeMission.objectiveSimple}
              </p>
            </div>
            <div className="shrink-0">
              <ComputingIllustration
                id={activeMission.illustrationId}
                alt={activeMission.illustrationAlt}
                compact
              />
            </div>
          </div>

          <SpeechControls text={currentSpeechText} uppercase={isEarlyGrade} />

          {/* Barra de 3 Etapas */}
          <div
            role="tablist"
            aria-label="Etapas da missão"
            className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100"
          >
            {[
              { id: 'exemplo' as const, label: isEarlyGrade ? '1. EXEMPLO' : '1. Exemplo guiado' },
              { id: 'atividade' as const, label: isEarlyGrade ? '2. ATIVIDADE' : '2. Atividade interativa' },
              { id: 'desafio' as const, label: isEarlyGrade ? '3. DESAFIO' : '3. Desafio final' },
            ].map((tab) => {
              const active = stage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    stopSpeech();
                    setStage(tab.id);
                  }}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border transition-colors ${
                    active
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'atividade' && isActivityDone && ' ✓'}
                  {tab.id === 'desafio' && isCompleted && ' ✓'}
                </button>
              );
            })}
          </div>
        </div>

        {/* ETAPA 1: EXEMPLO GUIADO */}
        {stage === 'exemplo' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {activeMission.guidedExample.heading}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeMission.guidedExample.summary}
                </p>
                <ol className="space-y-2 text-xs sm:text-sm text-slate-800">
                  {activeMission.guidedExample.steps.map((step) => (
                    <li key={step} className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 font-medium">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="md:col-span-5 flex justify-center">
                <ComputingIllustration
                  id={activeMission.illustrationId}
                  alt={activeMission.illustrationAlt}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setStage('atividade');
                }}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
              >
                <span>{isEarlyGrade ? 'IR PARA A ATIVIDADE' : 'Ir para a atividade interativa'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 2: ATIVIDADE INTERATIVA */}
        {stage === 'atividade' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
            <ComputingInteractiveActivity
              missionId={activeMission.id}
              isEarlyGrade={isEarlyGrade}
              config={activeMission.interactiveTask}
              alreadyDone={isActivityDone}
              onCompleteActivity={() => onCompleteActivity(activeMission.id)}
            />

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStage('exemplo')}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {isEarlyGrade ? 'REVER EXEMPLO' : 'Rever exemplo'}
              </button>

              <button
                type="button"
                disabled={!isActivityDone}
                onClick={() => {
                  stopSpeech();
                  setStage('desafio');
                }}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500"
              >
                <span>{isEarlyGrade ? 'IR PARA O DESAFIO FINAL' : 'Ir para o desafio final'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 3: DESAFIO CURTO COM CORREÇÃO AUTOMÁTICA */}
        {stage === 'desafio' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-800">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isEarlyGrade ? 'DESAFIO COM CORREÇÃO AUTOMÁTICA' : 'Desafio curto com correção automática'}</span>
            </div>

            <h2 className="font-display text-lg font-bold text-slate-900">
              {activeMission.challenge.question}
            </h2>

            <div className="space-y-2.5" role="radiogroup" aria-label="Alternativas do desafio">
              {activeMission.challenge.options.map((opt, idx) => {
                const chosen = selectedOption === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    onClick={() => {
                      setSelectedOption(idx);
                      if (challengeStatus === 'wrong') setChallengeStatus('idle');
                    }}
                    className={`w-full min-h-[48px] text-left rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold transition-colors ${
                      chosen
                        ? 'border-blue-700 bg-blue-50 text-blue-950 ring-2 ring-blue-100'
                        : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {challengeStatus === 'wrong' && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-800"
              >
                {isEarlyGrade
                  ? 'QUASE LÁ! ESCOLHA OUTRA ALTERNATIVA E TENTE NOVAMENTE.'
                  : 'Ainda não é essa alternativa. Releia o enunciado e tente novamente.'}
              </div>
            )}

            {challengeStatus === 'correct' && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-xs sm:text-sm text-emerald-950 space-y-2"
              >
                <p className="font-bold flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>{isEarlyGrade ? 'MISSÃO CONCLUÍDA!' : 'Missão concluída com sucesso!'}</span>
                </p>
                <p>{activeMission.challenge.explanation}</p>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStage('atividade')}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800"
              >
                {isEarlyGrade ? 'VOLTAR À ATIVIDADE' : 'Voltar à atividade'}
              </button>

              {challengeStatus !== 'correct' ? (
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleCheckChallenge}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500"
                >
                  {isEarlyGrade ? 'CONFERIR RESPOSTA' : 'Conferir resposta'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closeMission}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                >
                  {isEarlyGrade ? 'ESCOLHER PRÓXIMA MISSÃO' : 'Escolher próxima missão'}
                </button>
              )}
            </div>
          </section>
        )}

        <span className="sr-only" aria-live="polite">
          {liveStatus}
        </span>
      </div>
    );
  }

  // ============================================================================
  // VISÃO GERAL DAS TRILHAS (ESCOLHA DO ANO + MISSÕES POR EIXO)
  // ============================================================================
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      {/* Cabeçalho da Trilha */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-800">
            BNCC Computação · Ensino Fundamental 1 (sem necessidade de login)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Missões de Computação (1º ao 5º Ano)
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Escolha seu ano escolar e explore atividades interativas organizadas nos três eixos: Pensamento Computacional, Mundo Digital e Cultura Digital.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="text-right text-xs text-slate-700">
            <span className="font-mono tabular-nums font-bold text-emerald-700">
              {completedComputingIds.length + completedCreativeIds.length} de{' '}
              {COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length}
            </span>{' '}
            missões de computação concluídas
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos Portais Iniciais
          </button>
        </div>
      </div>

      {/* 4 Novas Missões das Oficinas Criativas (Estúdio SVG + Cine Kids IA) */}
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-indigo-950">
              Novas Missões Criativas: Estúdio SVG & Cine Kids IA
            </h2>
            <p className="text-xs text-slate-700">
              Pratique decomposição em camadas vetoriais, escrita de roteiros e alfabetização midiática sobre IA.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-bold text-indigo-900">
            {completedCreativeIds.length} de {CREATIVE_MISSIONS.length} concluídas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CREATIVE_MISSIONS.map((cm) => {
            const done = completedCreativeIds.includes(cm.id);
            return (
              <div
                key={cm.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-indigo-800">{cm.tag}</span>
                    <span className="font-mono font-semibold text-slate-600">{cm.bnccCode}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                    {cm.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-xs font-mono font-bold text-amber-700">
                    +{cm.starsReward} estrelas
                  </span>
                  {onNavigateUrl && (
                    <button
                      type="button"
                      onClick={() => onNavigateUrl(cm.targetUrl)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        done
                          ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {done
                        ? '✓ Concluída · Abrir de novo'
                        : cm.tool === 'estudio-svg'
                          ? 'Ir ao Estúdio SVG'
                          : 'Ir ao Cine Kids IA'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Seletor de Ano Escolar */}
      <div role="tablist" aria-label="Escolher ano escolar" className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {SCHOOL_YEARS.map((item) => {
          const active = selectedYear === item.year;
          const totalInYear = COMPUTING_MISSIONS.filter((m) => m.year === item.year).length;
          const doneInYear = COMPUTING_MISSIONS.filter(
            (m) => m.year === item.year && completedComputingIds.includes(m.id)
          ).length;

          return (
            <button
              key={item.year}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedYear(item.year)}
              className={`min-h-[68px] text-left rounded-xl border p-3 transition-colors ${
                active
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-blue-400'
              }`}
            >
              <p className="font-display text-base font-bold leading-tight">{item.label}</p>
              <p className={`mt-1 text-[11px] font-mono tabular-nums ${active ? 'text-blue-100' : 'text-slate-600'}`}>
                {doneInYear} de {totalInYear} concluídas
              </p>
            </button>
          );
        })}
      </div>

      {/* Resumo do Ano Selecionado */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <span>
          Exibindo <strong>{selectedYear}º Ano</strong> ·{' '}
          {selectedYear <= 2
            ? 'Instruções em CAIXA ALTA, ilustrações descritas e leitura em áudio pt-BR.'
            : 'Atividades progressivas com verificação automática e aplicação prática.'}
        </span>
        <span className="font-mono tabular-nums font-bold text-slate-900">
          {yearCompletedCount} de {yearMissions.length} missões concluídas neste ano
        </span>
      </div>

      {/* Missões agrupadas pelos 3 Eixos */}
      <div className="space-y-8">
        {COMPUTING_AXES.map((axis) => {
          const missionsInAxis = getMissionsByYearAndAxis(selectedYear, axis.id);
          if (missionsInAxis.length === 0) return null;

          const AxisIcon =
            axis.id === 'pensamento-computacional'
              ? Lightbulb
              : axis.id === 'mundo-digital'
                ? Cpu
                : Globe;

          return (
            <section key={axis.id} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <AxisIcon className="w-5 h-5 text-blue-700 shrink-0" />
                  <h2 className="font-display text-lg font-bold text-slate-900">{axis.label}</h2>
                </div>
                <p className="text-xs text-slate-600">{axis.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {missionsInAxis.map((mission) => {
                  const status = getMissionStatus(mission.id);
                  const statusText =
                    status === 'concluida'
                      ? 'Concluída'
                      : status === 'em-andamento'
                        ? 'Em andamento'
                        : 'Disponível';

                  return (
                    <article
                      key={mission.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                        status === 'concluida'
                          ? 'border-emerald-300 bg-emerald-50/40'
                          : status === 'em-andamento'
                            ? 'border-blue-300 bg-blue-50/30'
                            : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                          <span className="font-mono font-bold text-slate-800">
                            {mission.code} · {mission.stageSkill}
                          </span>
                          <span
                            className={`font-semibold ${
                              status === 'concluida'
                                ? 'text-emerald-800'
                                : status === 'em-andamento'
                                  ? 'text-blue-800'
                                  : 'text-slate-600'
                            }`}
                          >
                            {statusText}
                          </span>
                        </div>

                        <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                          {mission.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {mission.objectiveSimple}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-xs font-mono tabular-nums text-slate-600">
                          +{mission.starsReward} estrelas
                        </span>
                        <button
                          type="button"
                          onClick={() => openMission(mission)}
                          className={`min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                            status === 'concluida'
                              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                              : 'bg-blue-700 text-white hover:bg-blue-800'
                          }`}
                        >
                          {status === 'concluida' ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Refazer missão</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>{status === 'em-andamento' ? 'Continuar missão' : 'Iniciar missão'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <span className="sr-only" aria-live="polite">
        {liveStatus}
      </span>
    </div>
  );
};
