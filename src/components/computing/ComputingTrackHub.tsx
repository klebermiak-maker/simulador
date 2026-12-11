import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  Globe,
  GraduationCap,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  COMPUTING_AXES,
  COMPUTING_MISSIONS,
  getAxisLabel,
  getMissionsByYear,
  getMissionsByYearAndAxis,
  getStageSkillByCode,
  SCHOOL_YEARS,
} from '../../data/computingCurriculum';
import { CREATIVE_MISSIONS } from '../../data/creativeMissions';
import { ComputingMission, MissionStatus, SchoolYear } from '../../types/browser';
import { handleTablistKeyDown } from '../../utils/keyboardNav';
import {
  createFreshRedoDraft,
  loadMissionDraft,
  MISSION_DRAFTS_STORAGE_KEY,
  MissionAttemptDraft,
  MissionStage,
  saveMissionDraft,
} from '../../utils/missionDraftStorage';
import { playTone } from '../../utils/soundEffects';
import { stopSpeech } from '../../utils/speechPtBr';
import { ComputingIllustration } from './ComputingIllustration';
import { ComputingInteractiveActivity } from './ComputingInteractiveActivity';
import { SpeechControls } from './SpeechControls';

interface ComputingTrackHubProps {
  selectedYear: SchoolYear;
  teacherCatalogMode: boolean;
  requestedMissionId: string | null;
  requestedRedo?: boolean;
  onClearRequestedMission: () => void;
  crossYearNotice: string | null;
  onDismissCrossYearNotice: () => void;
  onChangeSchoolYear: () => void;
  completedComputingIds: string[];
  startedComputingIds: string[];
  activityDoneIds: string[];
  completedCreativeIds?: string[];
  starsByYear: Record<SchoolYear, number>;
  onStartMission: (missionId: string) => void;
  onCompleteActivity: (missionId: string) => void;
  onCompleteMission: (mission: ComputingMission) => void;
  onCelebrateYearComplete?: (year: SchoolYear) => void;
  onBackHome: () => void;
  onNavigateUrl?: (url: string) => void;
}

export const ComputingTrackHub: React.FC<ComputingTrackHubProps> = ({
  selectedYear,
  teacherCatalogMode,
  requestedMissionId,
  requestedRedo = false,
  onClearRequestedMission,
  crossYearNotice,
  onDismissCrossYearNotice,
  onChangeSchoolYear,
  completedComputingIds,
  startedComputingIds,
  activityDoneIds,
  completedCreativeIds = [],
  starsByYear,
  onStartMission,
  onCompleteActivity,
  onCompleteMission,
  onCelebrateYearComplete,
  onBackHome,
  onNavigateUrl,
}) => {
  const [teacherYear, setTeacherYear] = useState<SchoolYear>(selectedYear);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [stage, setStage] = useState<MissionStage>('exemplo');
  const [activityValidated, setActivityValidated] = useState(false);
  const [isRedoAttempt, setIsRedoAttempt] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [activityState, setActivityState] = useState<Record<string, unknown>>({});
  const [attemptNonce, setAttemptNonce] = useState(0);
  const [liveStatus, setLiveStatus] = useState('');

  const trackHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const missionHeadingRef = useRef<HTMLHeadingElement | null>(null);

  // Mantém o ano do professor sincronizado quando o ano selecionado muda
  useEffect(() => {
    setTeacherYear(selectedYear);
  }, [selectedYear]);

  const activeYear: SchoolYear = teacherCatalogMode ? teacherYear : selectedYear;

  const activeMission = useMemo(
    () => COMPUTING_MISSIONS.find((m) => m.id === activeMissionId) || null,
    [activeMissionId]
  );

  // Se o aluno trocou de ano enquanto estava com outra missão aberta, retorna à trilha do novo ano
  useEffect(() => {
    if (!teacherCatalogMode && activeMission && activeMission.year !== selectedYear) {
      setActiveMissionId(null);
    }
  }, [teacherCatalogMode, activeMission, selectedYear]);

  // Foco automático no título principal (<h1>) ao abrir trilha ou missão
  useEffect(() => {
    const target = activeMission ? missionHeadingRef.current : trackHeadingRef.current;
    if (target) {
      const timer = window.setTimeout(() => {
        target.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [activeMission?.id, activeYear]);

  const persistDraft = useCallback(
    (missionId: string, next: Omit<MissionAttemptDraft, 'updatedAt'>) => {
      saveMissionDraft(missionId, {
        ...next,
        updatedAt: Date.now(),
      });
    },
    []
  );

  const openMission = useCallback(
    (mission: ComputingMission, redo = false) => {
      stopSpeech();
      if (teacherCatalogMode && mission.year !== teacherYear) {
        setTeacherYear(mission.year);
      }

      if (redo) {
        const fresh = createFreshRedoDraft();
        saveMissionDraft(mission.id, fresh);
        setActiveMissionId(mission.id);
        setStage(fresh.stage);
        setActivityValidated(false);
        setIsRedoAttempt(true);
        setSelectedOption(null);
        setChallengeStatus('idle');
        setActivityState({});
        setAttemptNonce((n) => n + 1);
        setLiveStatus(`Nova tentativa iniciada para a missão ${mission.code}: ${mission.title}`);
        onStartMission(mission.id);
        return;
      }

      const savedDraft = loadMissionDraft(mission.id);
      if (savedDraft) {
        setActiveMissionId(mission.id);
        setStage(savedDraft.stage);
        setActivityValidated(savedDraft.activityValidated);
        setIsRedoAttempt(savedDraft.isRedoAttempt);
        setSelectedOption(savedDraft.challengeSelectedOption);
        setChallengeStatus(savedDraft.challengeStatus);
        setActivityState(savedDraft.activityState || {});
        setAttemptNonce((n) => n + 1);
        setLiveStatus(`Missão ${mission.code} retomada: ${mission.title}`);
        onStartMission(mission.id);
        return;
      }

      const alreadyCompleted = completedComputingIds.includes(mission.id);
      const initialValidated = alreadyCompleted || activityDoneIds.includes(mission.id);
      const initialStatus: 'idle' | 'correct' | 'wrong' = alreadyCompleted ? 'correct' : 'idle';

      setActiveMissionId(mission.id);
      setStage('exemplo');
      setActivityValidated(initialValidated);
      setIsRedoAttempt(false);
      setSelectedOption(null);
      setChallengeStatus(initialStatus);
      setActivityState({});
      setAttemptNonce((n) => n + 1);

      persistDraft(mission.id, {
        stage: 'exemplo',
        activityValidated: initialValidated,
        isRedoAttempt: false,
        challengeSelectedOption: null,
        challengeStatus: initialStatus,
        activityState: {},
      });

      setLiveStatus(`Missão ${mission.code} aberta: ${mission.title}`);
      onStartMission(mission.id);
    },
    [
      activityDoneIds,
      completedComputingIds,
      onStartMission,
      persistDraft,
      teacherCatalogMode,
      teacherYear,
    ]
  );

  // Abre uma missão solicitada via busca, Diário ou URL direta
  useEffect(() => {
    if (!requestedMissionId) return;
    const found = COMPUTING_MISSIONS.find((m) => m.id === requestedMissionId);
    if (found) {
      if (teacherCatalogMode || found.year === selectedYear) {
        openMission(found, requestedRedo);
      }
    }
    onClearRequestedMission();
  }, [
    requestedMissionId,
    requestedRedo,
    teacherCatalogMode,
    selectedYear,
    openMission,
    onClearRequestedMission,
  ]);

  // Sincronização de rascunho se outra guia do navegador editar a mesma missão
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== MISSION_DRAFTS_STORAGE_KEY || !activeMissionId) return;
      const latest = loadMissionDraft(activeMissionId);
      if (!latest) return;
      setStage(latest.stage);
      setActivityValidated(latest.activityValidated);
      setIsRedoAttempt(latest.isRedoAttempt);
      setSelectedOption(latest.challengeSelectedOption);
      setChallengeStatus(latest.challengeStatus);
      setActivityState(latest.activityState || {});
      setAttemptNonce((n) => n + 1);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [activeMissionId]);

  const getMissionStatus = (missionId: string): MissionStatus => {
    if (completedComputingIds.includes(missionId)) return 'concluida';
    if (
      startedComputingIds.includes(missionId) ||
      activityDoneIds.includes(missionId) ||
      loadMissionDraft(missionId) !== null
    ) {
      return 'em-andamento';
    }
    return 'disponivel';
  };

  const closeMission = () => {
    stopSpeech();
    setActiveMissionId(null);
    setLiveStatus(`Voltou para os Desafios do ${activeYear}º ano.`);
  };

  const yearMissions = useMemo(() => getMissionsByYear(activeYear), [activeYear]);
  const yearCompletedCount = yearMissions.filter((m) =>
    completedComputingIds.includes(m.id)
  ).length;
  const allYearCompleted = yearMissions.length > 0 && yearCompletedCount === yearMissions.length;
  const currentYearStars = starsByYear[activeYear] || 0;

  const handleStageChange = (nextStage: MissionStage) => {
    if (!activeMission) return;
    stopSpeech();
    setStage(nextStage);
    persistDraft(activeMission.id, {
      stage: nextStage,
      activityValidated,
      isRedoAttempt,
      challengeSelectedOption: selectedOption,
      challengeStatus,
      activityState,
    });
  };

  const handleActivityDraftUpdate = useCallback(
    (nextActivityState: Record<string, unknown>) => {
      if (!activeMissionId) return;
      setActivityState(nextActivityState);
      persistDraft(activeMissionId, {
        stage,
        activityValidated,
        isRedoAttempt,
        challengeSelectedOption: selectedOption,
        challengeStatus,
        activityState: nextActivityState,
      });
    },
    [
      activeMissionId,
      activityValidated,
      challengeStatus,
      isRedoAttempt,
      persistDraft,
      selectedOption,
      stage,
    ]
  );

  const handleActivitySolved = useCallback(() => {
    if (!activeMission) return;
    setActivityValidated(true);
    persistDraft(activeMission.id, {
      stage,
      activityValidated: true,
      isRedoAttempt,
      challengeSelectedOption: selectedOption,
      challengeStatus,
      activityState,
    });
    playTone('success');
    onCompleteActivity(activeMission.id);
  }, [
    activeMission,
    activityState,
    challengeStatus,
    isRedoAttempt,
    onCompleteActivity,
    persistDraft,
    selectedOption,
    stage,
  ]);

  // ============================================================================
  // VISÃO INTERNA DE UMA MISSÃO (1. Exemplo -> 2. Atividade -> 3. Desafio)
  // ============================================================================
  if (activeMission) {
    const isEarlyGrade = activeMission.year <= 2;
    const isCompleted = completedComputingIds.includes(activeMission.id);
    const stageSkill = getStageSkillByCode(activeMission.stageSkill);

    const sameYearMissions = getMissionsByYear(activeMission.year);
    const currentIdxInYear = sameYearMissions.findIndex((m) => m.id === activeMission.id);
    const nextUncompletedInYear =
      sameYearMissions.find(
        (m, idx) => idx > currentIdxInYear && !completedComputingIds.includes(m.id)
      ) ||
      sameYearMissions.find(
        (m) => m.id !== activeMission.id && !completedComputingIds.includes(m.id)
      ) ||
      (currentIdxInYear >= 0 && currentIdxInYear + 1 < sameYearMissions.length
        ? sameYearMissions[currentIdxInYear + 1]
        : null);

    const handleCheckChallenge = () => {
      if (!activityValidated) {
        playTone('hint');
        setLiveStatus(
          'Conclua e valide a atividade interativa antes de responder ao desafio final.'
        );
        return;
      }
      if (selectedOption === null) return;
      if (selectedOption === activeMission.challenge.correctIndex) {
        setChallengeStatus('correct');
        persistDraft(activeMission.id, {
          stage,
          activityValidated: true,
          isRedoAttempt,
          challengeSelectedOption: selectedOption,
          challengeStatus: 'correct',
          activityState,
        });
        setLiveStatus(`Resposta correta! ${activeMission.challenge.explanation}`);
        onCompleteMission(activeMission);
      } else {
        playTone('hint');
        setChallengeStatus('wrong');
        persistDraft(activeMission.id, {
          stage,
          activityValidated,
          isRedoAttempt,
          challengeSelectedOption: selectedOption,
          challengeStatus: 'wrong',
          activityState,
        });
        setLiveStatus('Resposta incorreta. Leia novamente a dica e tente outra alternativa.');
      }
    };

    const currentSpeechText =
      stage === 'exemplo'
        ? activeMission.guidedExample.speechText
        : stage === 'atividade'
          ? `${activeMission.title}. ${activeMission.interactiveTask.prompt}`
          : activeMission.challenge.speechText;

    const stageTabs: { id: MissionStage; label: string }[] = [
      { id: 'exemplo', label: isEarlyGrade ? '1. EXEMPLO' : '1. Exemplo guiado' },
      { id: 'atividade', label: isEarlyGrade ? '2. ATIVIDADE' : '2. Atividade interativa' },
      { id: 'desafio', label: isEarlyGrade ? '3. DESAFIO FINAL' : '3. Desafio final' },
    ];

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-5">
        {/* Topo de navegação da missão */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={closeMission}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {isEarlyGrade
                ? `VOLTAR AOS DESAFIOS DO ${activeMission.year}º ANO`
                : `Voltar aos Desafios do ${activeMission.year}º ano`}
            </span>
          </button>

          <div className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
            <span className="font-mono font-bold text-blue-800">{activeMission.code}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMission.year}º ano</span>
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
              <div className="text-xs font-semibold text-slate-600 flex flex-wrap items-center gap-1.5">
                <span>
                  Status:{' '}
                  <strong className={isCompleted ? 'text-emerald-700' : 'text-blue-800'}>
                    {isCompleted
                      ? isRedoAttempt
                        ? 'Concluída (refazendo tentativa)'
                        : 'Concluída'
                      : 'Em andamento'}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Recompensa:{' '}
                  <span className="font-mono tabular-nums">{activeMission.starsReward}</span>{' '}
                  estrelas (concedidas na primeira conclusão)
                </span>
              </div>
              <h1
                ref={missionHeadingRef}
                tabIndex={-1}
                className="font-display text-xl sm:text-2xl font-bold text-slate-900 focus:outline-none"
              >
                {activeMission.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isEarlyGrade
                  ? activeMission.objectiveSimple.toUpperCase()
                  : activeMission.objectiveSimple}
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <SpeechControls text={currentSpeechText} uppercase={isEarlyGrade} />
            {isCompleted && (
              <button
                type="button"
                onClick={() => openMission(activeMission, true)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEarlyGrade ? 'REFAZER MISSÃO' : 'Refazer missão'}</span>
              </button>
            )}
          </div>

          {/* Barra de 3 Etapas com navegação por setas */}
          <div
            role="tablist"
            aria-label="Etapas da missão"
            className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100"
          >
            {stageTabs.map((tab, idx) => {
              const active = stage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onKeyDown={(e) =>
                    handleTablistKeyDown(e, idx, stageTabs.length, (nextIdx) =>
                      handleStageChange(stageTabs[nextIdx].id)
                    )
                  }
                  onClick={() => handleStageChange(tab.id)}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border transition-colors inline-flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.id === 'desafio' && !activityValidated && (
                    <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
                  )}
                  <span>{tab.label}</span>
                  {tab.id === 'atividade' && activityValidated && <span aria-label="validada"> ✓</span>}
                  {tab.id === 'desafio' && challengeStatus === 'correct' && (
                    <span aria-label="concluída"> ✓</span>
                  )}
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
                    <li
                      key={step}
                      className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 font-medium"
                    >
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
                onClick={() => handleStageChange('atividade')}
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
              key={`${activeMission.id}-${attemptNonce}`}
              missionId={activeMission.id}
              isEarlyGrade={isEarlyGrade}
              config={activeMission.interactiveTask}
              alreadyDone={activityValidated}
              initialDraftState={activityState}
              onDraftStateChange={handleActivityDraftUpdate}
              onCompleteActivity={handleActivitySolved}
            />

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleStageChange('exemplo')}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {isEarlyGrade ? 'REVER EXEMPLO' : 'Rever exemplo'}
              </button>

              <button
                type="button"
                disabled={!activityValidated}
                onClick={() => handleStageChange('desafio')}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500"
              >
                <span>{isEarlyGrade ? 'IR PARA O DESAFIO FINAL' : 'Ir para o desafio final'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 3: DESAFIO FINAL COM CORREÇÃO AUTOMÁTICA (BLOQUEADO ATÉ VALIDAR A PRÁTICA) */}
        {stage === 'desafio' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-800">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>
                {isEarlyGrade
                  ? 'DESAFIO FINAL COM CORREÇÃO AUTOMÁTICA'
                  : 'Desafio final com correção automática'}
              </span>
            </div>

            {!activityValidated && (
              <div
                role="alert"
                className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 space-y-3 text-xs sm:text-sm text-amber-950"
              >
                <p className="font-bold flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    {isEarlyGrade
                      ? 'COMPLETE E VALIDE A ATIVIDADE INTERATIVA ANTES DE CONCLUIR O DESAFIO FINAL.'
                      : 'Complete e valide primeiro a etapa 2 (Atividade interativa) para liberar a conclusão do desafio final.'}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => handleStageChange('atividade')}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-bold hover:bg-blue-800"
                >
                  <span>
                    {isEarlyGrade ? 'IR PARA A ATIVIDADE INTERATIVA' : 'Ir para a atividade interativa'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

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
                    disabled={!activityValidated}
                    onClick={() => {
                      setSelectedOption(idx);
                      const nextStatus = challengeStatus === 'wrong' ? 'idle' : challengeStatus;
                      if (challengeStatus === 'wrong') setChallengeStatus('idle');
                      persistDraft(activeMission.id, {
                        stage,
                        activityValidated,
                        isRedoAttempt,
                        challengeSelectedOption: idx,
                        challengeStatus: nextStatus,
                        activityState,
                      });
                    }}
                    className={`w-full min-h-[48px] text-left rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${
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
                onClick={() => handleStageChange('atividade')}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800"
              >
                {isEarlyGrade ? 'VOLTAR À ATIVIDADE' : 'Voltar à atividade'}
              </button>

              {challengeStatus !== 'correct' ? (
                <button
                  type="button"
                  disabled={!activityValidated || selectedOption === null}
                  onClick={handleCheckChallenge}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500"
                >
                  {isEarlyGrade ? 'CONFERIR RESPOSTA' : 'Conferir resposta'}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={closeMission}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {isEarlyGrade ? `VER TRILHA DO ${activeMission.year}º ANO` : `Ver trilha do ${activeMission.year}º ano`}
                  </button>
                  {nextUncompletedInYear && (
                    <button
                      type="button"
                      onClick={() => openMission(nextUncompletedInYear, false)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                    >
                      <span>{isEarlyGrade ? 'PRÓXIMA MISSÃO' : 'Próxima missão'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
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
  // VISÃO GERAL DA TRILHA DO ANO ESCOLAR SELECIONADO
  // ============================================================================
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      {/* Aviso curto quando um atalho/busca aponta para outro ano escolar */}
      {crossYearNotice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-amber-950 font-semibold"
        >
          <span>{crossYearNotice}</span>
          <button
            type="button"
            onClick={onDismissCrossYearNotice}
            aria-label="Fechar aviso"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg hover:bg-amber-100 text-amber-900 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cabeçalho da Trilha */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-800">
            BNCC Computação · Acesso público sem login
            {teacherCatalogMode ? ' · Modo Professor (Catálogo Completo)' : ''}
          </p>
          <h1
            ref={trackHeadingRef}
            tabIndex={-1}
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 focus:outline-none"
          >
            Desafios do {activeYear}º ano
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {activeYear <= 2
              ? 'ATIVIDADES COM LETRAS MAIÚSCULAS, ILUSTRAÇÕES E LEITURA EM VOZ ALTA EM PORTUGUÊS.'
              : 'Explore atividades progressivas organizadas em Pensamento Computacional, Mundo Digital e Cultura Digital.'}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-slate-800">
            <span className="font-mono tabular-nums font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1">
              {yearCompletedCount} de {yearMissions.length} desafios concluídos
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              {currentYearStars} estrelas
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onChangeSchoolYear}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-blue-300 bg-blue-50 text-xs font-bold text-blue-900 hover:bg-blue-100"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Trocar ano escolar</span>
            </button>

            {teacherCatalogMode && (
              <button
                type="button"
                onClick={onBackHome}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Portais e Laboratórios</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mensagem de Conclusão da Trilha do Ano */}
      {allYearCompleted && (
        <div
          role="status"
          className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-emerald-950">
                Você concluiu os desafios do {activeYear}º ano!
              </h2>
              <p className="text-xs sm:text-sm text-emerald-900">
                Parabéns! Você pode refazer qualquer missão para praticar ou escolher outro ano escolar mantendo todas as suas estrelas salvas.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onCelebrateYearComplete && (
              <button
                type="button"
                onClick={() => onCelebrateYearComplete(activeYear)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs sm:text-sm font-bold hover:bg-amber-600 transition-colors"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Comemorar conquista</span>
              </button>
            )}
            <button
              type="button"
              onClick={onChangeSchoolYear}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-bold hover:bg-emerald-800"
            >
              Trocar ano escolar
            </button>
          </div>
        </div>
      )}

      {/* Barra de progresso do ano atual */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Progresso nos Desafios do {activeYear}º ano</span>
          <span className="font-mono tabular-nums font-bold text-slate-900">
            {yearCompletedCount} de {yearMissions.length} desafios concluídos
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-600 rounded-full transition-all duration-500"
            style={{
              width: `${Math.round((yearCompletedCount / Math.max(1, yearMissions.length)) * 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Seletor de Ano Escolar e Oficinas Criativas (exclusivo no Modo Professor) */}
      {teacherCatalogMode && (
        <>
          <div
            role="tablist"
            aria-label="Catálogo de anos escolares (Modo Professor)"
            className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
          >
            {SCHOOL_YEARS.map((item, idx) => {
              const active = activeYear === item.year;
              const totalInYear = getMissionsByYear(item.year).length;
              const doneInYear = getMissionsByYear(item.year).filter((m) =>
                completedComputingIds.includes(m.id)
              ).length;

              return (
                <button
                  key={item.year}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onKeyDown={(e) =>
                    handleTablistKeyDown(e, idx, SCHOOL_YEARS.length, (nextIdx) =>
                      setTeacherYear(SCHOOL_YEARS[nextIdx].year)
                    )
                  }
                  onClick={() => setTeacherYear(item.year)}
                  className={`min-h-[68px] text-left rounded-xl border p-3 transition-colors ${
                    active
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-blue-400'
                  }`}
                >
                  <p className="font-display text-base font-bold leading-tight">{item.label}</p>
                  <p
                    className={`mt-1 text-[11px] font-mono tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-600'
                    }`}
                  >
                    {doneInYear} de {totalInYear} concluídos
                  </p>
                </button>
              );
            })}
          </div>

          <section className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-indigo-950">
                  Oficinas Criativas (Modo Professor): Estúdio SVG &amp; Cine Kids IA
                </h2>
                <p className="text-xs text-slate-700">
                  Acesso docente às oficinas de camadas vetoriais e animação procedural 60fps.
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
                      done ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'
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
                          className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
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
        </>
      )}

      {/* Missões agrupadas pelos 3 Eixos (somente do ano ativo) */}
      <div className="space-y-8">
        {COMPUTING_AXES.map((axis) => {
          const missionsInAxis = getMissionsByYearAndAxis(activeYear, axis.id);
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
                        <div className="flex items-center gap-2">
                          {status === 'concluida' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => openMission(mission, false)}
                                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300 bg-white text-emerald-900 text-xs font-semibold hover:bg-emerald-50 whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Rever</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openMission(mission, true)}
                                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 whitespace-nowrap"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Refazer missão</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openMission(mission, false)}
                              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 whitespace-nowrap"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>
                                {status === 'em-andamento' ? 'Continuar missão' : 'Iniciar missão'}
                              </span>
                            </button>
                          )}
                        </div>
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
