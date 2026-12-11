import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Cpu,
  Droplets,
  Globe,
  Layers,
  Leaf,
  Lock,
  Mountain,
  Orbit,
  RefreshCw,
  Shapes,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { MissionDefinition, SchoolYear } from '../../types/browser';
import {
  COMPUTING_MISSIONS,
  getAxisLabel,
  getMissionsByYear,
  SCHOOL_YEARS,
} from '../../data/computingCurriculum';
import { CREATIVE_MISSIONS } from '../../data/creativeMissions';
import { playTone } from '../../utils/soundEffects';

interface MissionPanelProps {
  isOpen: boolean;
  onClose: () => void;
  missions: MissionDefinition[];
  completedStepIds: string[];
  completedMissionIds: string[];
  completedComputingIds: string[];
  inProgressComputingIds: string[];
  completedCreativeIds: string[];
  stars: number;
  starsByYear: Record<SchoolYear, number>;
  selectedYear: SchoolYear | null;
  teacherCatalogMode: boolean;
  onNavigateToUrl: (url: string) => void;
  onOpenComputingMission: (missionId: string, redo?: boolean) => void;
  onChangeSchoolYear: () => void;
}

const BADGE_ICON_MAP = {
  planet: Orbit,
  droplet: Droplets,
  shield: ShieldCheck,
  leaf: Leaf,
  mountain: Mountain,
  globe: Globe,
  shapes: Shapes,
  calculator: Calculator,
};

interface EarnedBadgeItem {
  id: string;
  label: string;
  code: string;
  starsReward: number;
  kind: 'computing' | 'creative' | 'lab';
  axisOrSubject: string;
}

export const MissionPanel: React.FC<MissionPanelProps> = ({
  isOpen,
  onClose,
  missions,
  completedStepIds,
  completedMissionIds,
  completedComputingIds,
  inProgressComputingIds,
  completedCreativeIds,
  stars,
  starsByYear,
  selectedYear,
  teacherCatalogMode,
  onNavigateToUrl,
  onOpenComputingMission,
  onChangeSchoolYear,
}) => {
  const [selectedBadgeNote, setSelectedBadgeNote] = useState<string | null>(null);

  const yearMissions = useMemo(
    () => (selectedYear ? getMissionsByYear(selectedYear) : COMPUTING_MISSIONS),
    [selectedYear]
  );

  const completedInYear = useMemo(
    () => yearMissions.filter((m) => completedComputingIds.includes(m.id)),
    [completedComputingIds, yearMissions]
  );

  const isFilteredStudentMode = !teacherCatalogMode && selectedYear !== null;

  const earnedBadges = useMemo<EarnedBadgeItem[]>(() => {
    if (isFilteredStudentMode && selectedYear) {
      return completedInYear.map((m) => ({
        id: m.id,
        label: m.title,
        code: m.code,
        starsReward: m.starsReward,
        kind: 'computing',
        axisOrSubject: getAxisLabel(m.axis),
      }));
    }

    const list: EarnedBadgeItem[] = [];
    for (const m of COMPUTING_MISSIONS) {
      if (completedComputingIds.includes(m.id)) {
        list.push({
          id: m.id,
          label: m.title,
          code: m.code,
          starsReward: m.starsReward,
          kind: 'computing',
          axisOrSubject: `${m.year}º ano · ${getAxisLabel(m.axis)}`,
        });
      }
    }
    for (const cm of CREATIVE_MISSIONS) {
      if (completedCreativeIds.includes(cm.id)) {
        list.push({
          id: cm.id,
          label: cm.badgeName,
          code: cm.bnccCode,
          starsReward: cm.starsReward,
          kind: 'creative',
          axisOrSubject: cm.tag,
        });
      }
    }
    for (const lm of missions) {
      if (completedMissionIds.includes(lm.id)) {
        list.push({
          id: lm.id,
          label: lm.badgeName,
          code: lm.bnccCode,
          starsReward: lm.starsReward,
          kind: 'lab',
          axisOrSubject: lm.subject,
        });
      }
    }
    return list;
  }, [
    completedComputingIds,
    completedCreativeIds,
    completedInYear,
    completedMissionIds,
    isFilteredStudentMode,
    missions,
    selectedYear,
  ]);

  const unlockedYearTrophies = useMemo(() => {
    const yearsToCheck: SchoolYear[] =
      isFilteredStudentMode && selectedYear ? [selectedYear] : SCHOOL_YEARS.map((y) => y.year);
    return yearsToCheck.map((yr) => {
      const list = getMissionsByYear(yr);
      const done = list.filter((m) => completedComputingIds.includes(m.id)).length;
      return {
        year: yr,
        done,
        total: list.length,
        unlocked: list.length > 0 && done === list.length,
        stars: starsByYear[yr] ?? 0,
      };
    });
  }, [completedComputingIds, isFilteredStudentMode, selectedYear, starsByYear]);

  if (!isOpen) return null;

  const yearCompletedAll =
    isFilteredStudentMode &&
    yearMissions.length > 0 &&
    completedInYear.length === yearMissions.length;
  const displayedStars = isFilteredStudentMode && selectedYear ? starsByYear[selectedYear] ?? 0 : stars;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={
        isFilteredStudentMode && selectedYear
          ? `Diário do ${selectedYear}º ano`
          : 'Diário de Missões do Chrome Kids'
      }
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 leading-tight">
                {isFilteredStudentMode && selectedYear
                  ? `Diário do ${selectedYear}º ano`
                  : 'Diário de Missões (Catálogo Completo)'}
              </h2>
              <p className="text-xs text-slate-600 tabular-nums">
                {isFilteredStudentMode && selectedYear
                  ? `${completedInYear.length} de ${yearMissions.length} desafios concluídos`
                  : `${completedComputingIds.length}/${COMPUTING_MISSIONS.length} Computação · ${completedMissionIds.length}/${missions.length} 3D`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar diário de missões"
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-200 text-slate-600 inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de estrelas */}
        <div className="px-5 py-3 bg-amber-50/70 border-b border-amber-200/80 flex items-center justify-between gap-2">
          <div className="group flex items-center gap-2 text-amber-950 font-semibold text-sm">
            <Star className="w-5 h-5 fill-amber-400 text-amber-600 shrink-0 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-125" />
            <span className="tabular-nums">
              {displayedStars} {displayedStars === 1 ? 'estrela' : 'estrelas'}
              {isFilteredStudentMode && selectedYear ? ` no ${selectedYear}º ano` : ' no total'}
            </span>
          </div>
          {isFilteredStudentMode && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onChangeSchoolYear();
              }}
              className="min-h-[38px] px-3 py-1 rounded-lg border border-amber-300 bg-white text-xs font-bold text-amber-950 hover:bg-amber-100"
            >
              Trocar ano escolar
            </button>
          )}
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Galeria Interativa de Troféus e Insígnias Conquistadas */}
          <section
            aria-label="Troféus e insígnias conquistadas"
            className="rounded-2xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xs font-bold uppercase tracking-wide text-amber-900 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Troféus e Insígnias</span>
              </h3>
              <span className="text-[11px] font-bold text-amber-800 tabular-nums">
                {earnedBadges.length}{' '}
                {earnedBadges.length === 1 ? 'insígnia' : 'insígnias'}
              </span>
            </div>

            {/* Troféu(s) de Ano Escolar */}
            <div
              className={`grid gap-2 ${
                unlockedYearTrophies.length === 1 ? 'grid-cols-1' : 'grid-cols-5'
              }`}
            >
              {unlockedYearTrophies.map((t) => (
                <button
                  key={t.year}
                  type="button"
                  onClick={() => {
                    playTone(t.unlocked ? 'coin' : 'pop');
                    setSelectedBadgeNote(
                      t.unlocked
                        ? `Troféu do ${t.year}º ano desbloqueado! Todos os ${t.total} desafios concluídos (${t.stars} estrelas).`
                        : `Troféu do ${t.year}º ano: faltam ${t.total - t.done} ${
                            t.total - t.done === 1 ? 'desafio' : 'desafios'
                          } para desbloquear.`
                    );
                  }}
                  aria-label={
                    t.unlocked
                      ? `Troféu do ${t.year}º ano conquistado com ${t.stars} estrelas`
                      : `Troféu do ${t.year}º ano bloqueado: ${t.done} de ${t.total} desafios`
                  }
                  className={`rounded-xl border text-left transition-all ${
                    t.unlocked
                      ? 'trophy-card border-amber-400 bg-white p-2.5 cursor-pointer'
                      : 'border-slate-200 bg-slate-50/80 p-2 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`flex items-center ${
                      unlockedYearTrophies.length === 1
                        ? 'justify-between gap-3'
                        : 'flex-col justify-center gap-1 text-center'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          t.unlocked
                            ? 'bg-amber-100 text-amber-600 border border-amber-300'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {t.unlocked ? (
                          <>
                            <Trophy className="trophy-icon w-5 h-5" />
                            <Sparkles
                              aria-hidden="true"
                              className="trophy-sparkle w-3.5 h-3.5 text-amber-500 absolute -top-1.5 -right-1.5"
                            />
                          </>
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>
                      {unlockedYearTrophies.length === 1 && (
                        <div>
                          <p className="font-display text-sm font-bold text-slate-900 leading-tight">
                            {t.unlocked
                              ? `Troféu Completo do ${t.year}º ano`
                              : `Troféu do ${t.year}º ano`}
                          </p>
                          <p className="text-[11px] text-slate-600 tabular-nums">
                            {t.unlocked
                              ? `${t.done}/${t.total} desafios · ${t.stars} estrelas`
                              : `${t.done} de ${t.total} desafios concluídos`}
                          </p>
                        </div>
                      )}
                    </div>

                    {unlockedYearTrophies.length > 1 ? (
                      <span className="text-[11px] font-bold text-slate-800 tabular-nums">
                        {t.year}º ({t.done}/{t.total})
                      </span>
                    ) : (
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                          t.unlocked
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {t.unlocked ? 'Conquistado ★' : 'Em progresso'}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Grade de Insígnias Conquistadas com micro-interações no hover/foco */}
            {earnedBadges.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {earnedBadges.map((badge) => (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => {
                      playTone('coin');
                      setSelectedBadgeNote(
                        `Insígnia ${badge.code} (${badge.label}) conquistada! +${badge.starsReward} estrelas em ${badge.axisOrSubject}.`
                      );
                    }}
                    className="badge-medallion rounded-xl border border-emerald-300 bg-white p-2.5 text-left flex items-center gap-2.5 cursor-pointer"
                  >
                    <div className="relative w-9 h-9 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center shrink-0">
                      <Award className="badge-icon w-4 h-4" />
                      <Sparkles
                        aria-hidden="true"
                        className="trophy-sparkle w-3 h-3 text-amber-500 absolute -top-1 -right-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-mono font-bold text-emerald-800 truncate">
                        {badge.code}
                      </p>
                      <p className="text-xs font-bold text-slate-900 truncate leading-tight">
                        {badge.label}
                      </p>
                      <p className="text-[10px] font-semibold text-amber-700 tabular-nums">
                        +{badge.starsReward} ★
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600 bg-white/80 rounded-xl border border-amber-200/70 px-3 py-2">
                Conclua sua primeira missão para colecionar insígnias brilhantes aqui!
              </p>
            )}

            {selectedBadgeNote && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-[11px] font-semibold text-slate-800 flex items-start justify-between gap-2"
              >
                <span>{selectedBadgeNote}</span>
                <button
                  type="button"
                  onClick={() => setSelectedBadgeNote(null)}
                  aria-label="Fechar detalhe da insígnia"
                  className="text-slate-500 hover:text-slate-800 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>

          {yearCompletedAll && selectedYear && (
            <div
              role="status"
              aria-live="polite"
              className="trophy-card rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 text-emerald-950 space-y-1"
            >
              <p className="font-display text-base font-bold flex items-center gap-2">
                <Award className="trophy-icon w-5 h-5 text-emerald-700 shrink-0" />
                <span>Você concluiu os desafios do {selectedYear}º ano!</span>
              </p>
              <p className="text-xs text-emerald-900">
                Todas as {yearMissions.length} missões deste ano foram registradas no Diário. Você pode refazer qualquer desafio quando quiser.
              </p>
            </div>
          )}

          {/* MODO ALUNO: APENAS OS DESAFIOS DO ANO SELECIONADO */}
          {isFilteredStudentMode && selectedYear ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Desafios do {selectedYear}º ano ({completedInYear.length}/{yearMissions.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateToUrl('https://computacao.escola/trilhas');
                    onClose();
                  }}
                  className="text-xs font-bold text-blue-700 hover:underline min-h-[36px] px-2"
                >
                  Abrir trilha
                </button>
              </div>

              {yearMissions.map((mission) => {
                const isDone = completedComputingIds.includes(mission.id);
                const isInProgress = !isDone && inProgressComputingIds.includes(mission.id);

                return (
                  <div
                    key={mission.id}
                    className={`rounded-2xl border p-3.5 space-y-2.5 transition-all duration-200 ${
                      isDone
                        ? 'badge-medallion border-emerald-300 bg-emerald-50/60'
                        : isInProgress
                          ? 'border-amber-300 bg-amber-50/40 hover:border-amber-400'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-mono font-bold text-blue-800">
                          {mission.code} · {getAxisLabel(mission.axis)}
                        </p>
                        <h4 className="font-display text-sm font-bold text-slate-900 leading-snug mt-0.5">
                          {mission.title}
                        </h4>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-lg shrink-0 inline-flex items-center gap-1 ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-900'
                            : isInProgress
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isDone && <Award className="badge-icon w-3 h-3" />}
                        <span>
                          {isDone ? 'Concluída' : isInProgress ? 'Em andamento' : 'Disponível'}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-semibold text-amber-800 inline-flex items-center gap-1 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-600" />
                        +{mission.starsReward} estrelas
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenComputingMission(mission.id, isDone);
                          onClose();
                        }}
                        className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          isDone
                            ? 'border border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-50'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Refazer missão</span>
                          </>
                        ) : (
                          <span>{isInProgress ? 'Continuar' : 'Abrir desafio'}</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* MODO PROFESSOR / CATÁLOGO COMPLETO */
            <>
              <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/70 p-4 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        Trilhas BNCC Computação (1º ao 5º Ano)
                      </h3>
                      <span className="text-xs font-bold text-blue-800 tabular-nums">
                        {completedComputingIds.length}/{COMPUTING_MISSIONS.length}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-0.5 leading-snug">
                      Visão completa para acompanhamento do professor.
                    </p>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-700 rounded-full transition-all"
                    style={{
                      width: `${Math.round(
                        (completedComputingIds.length / COMPUTING_MISSIONS.length) * 100
                      )}%`,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateToUrl('https://computacao.escola/trilhas');
                    onClose();
                  }}
                  className="w-full min-h-[42px] rounded-xl bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 transition-colors"
                >
                  Abrir Trilhas de Computação
                </button>
              </div>

              <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-indigo-700" />
                    <span>Oficinas: Estúdio SVG &amp; Cine Kids IA</span>
                  </h3>
                  <span className="text-xs font-bold text-indigo-800 tabular-nums">
                    {completedCreativeIds.length}/{CREATIVE_MISSIONS.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {CREATIVE_MISSIONS.map((cm) => {
                    const done = completedCreativeIds.includes(cm.id);
                    return (
                      <div
                        key={cm.id}
                        className={`rounded-xl border p-2.5 text-xs space-y-1.5 ${
                          done
                            ? 'badge-medallion border-emerald-300 bg-emerald-50/70'
                            : 'border-indigo-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">{cm.title}</span>
                          <span className="font-bold text-emerald-700 shrink-0 inline-flex items-center gap-1">
                            {done && <Award className="badge-icon w-3.5 h-3.5" />}
                            {done ? '✓ Feita' : `+${cm.starsReward}★`}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">{cm.description}</p>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigateToUrl(cm.targetUrl);
                            onClose();
                          }}
                          className="min-h-[34px] px-3 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-700"
                        >
                          {done ? 'Abrir oficina' : 'Ir para oficina'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {missions.map((mission) => {
                const isComplete = completedMissionIds.includes(mission.id);
                const BadgeIcon = BADGE_ICON_MAP[mission.badgeIcon];
                const doneSteps = mission.steps.filter((s) =>
                  completedStepIds.includes(s.id)
                ).length;

                return (
                  <div
                    key={mission.id}
                    className={`rounded-2xl border p-4 space-y-3 ${
                      isComplete
                        ? 'badge-medallion border-emerald-300 bg-emerald-50/50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isComplete
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {isComplete ? (
                          <>
                            <Award className="badge-icon w-5 h-5" />
                            <Sparkles
                              aria-hidden="true"
                              className="trophy-sparkle w-3.5 h-3.5 text-amber-300 absolute -top-1 -right-1"
                            />
                          </>
                        ) : (
                          <BadgeIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-blue-700">
                            {mission.bnccCode}
                          </span>
                          <span className="text-xs font-bold text-amber-700 tabular-nums">
                            +{mission.starsReward} ★
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-slate-900 leading-snug mt-0.5">
                          {mission.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {mission.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1 border-t border-slate-100">
                      {mission.steps.map((step) => {
                        const done = completedStepIds.includes(step.id);
                        return (
                          <div key={step.id} className="flex items-center gap-2 text-xs">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                done ? 'text-emerald-600' : 'text-slate-300'
                              }`}
                            />
                            <span
                              className={
                                done ? 'text-slate-800 font-medium line-through' : 'text-slate-600'
                              }
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {doneSteps}/{mission.steps.length} etapas
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          onNavigateToUrl(mission.targetUrl);
                          onClose();
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isComplete ? 'Revisitar laboratório' : 'Ir para o laboratório'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
