import React from 'react';
import {
  Boxes,
  Calculator,
  Check,
  Compass,
  Droplets,
  Flag,
  Globe,
  Leaf,
  Mountain,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { MissionDefinition } from '../../types/browser';
import { AvatarId, getStudentAvatar, renderAvatarIcon } from './avatars';

interface MissionJourneyMapProps {
  missions: MissionDefinition[];
  completedStepIds: string[];
  completedMissionIds: string[];
  activeMissionId: string | null;
  avatarId: AvatarId;
  onSelectMission: (missionId: string) => void;
}

const NODE_COORDS = [
  { x: 17, y: 17, shortLabel: 'Planetas' },
  { x: 50, y: 15, shortLabel: 'Água' },
  { x: 83, y: 18, shortLabel: 'Escudo' },
  { x: 83, y: 50, shortLabel: 'Plantas' },
  { x: 50, y: 48, shortLabel: 'Relevo' },
  { x: 17, y: 51, shortLabel: 'Globo' },
  { x: 17, y: 83, shortLabel: 'Sólidos' },
  { x: 50, y: 85, shortLabel: 'Frações' },
];

const TROPHY_COORD = { x: 83, y: 82, shortLabel: 'Guardião' };

// Segmentos da trilha em viewBox 0..100 x 0..100 conectando os 8 nós + troféu final
const SEGMENT_PATHS = [
  'M 17 17 Q 33 11, 50 15',
  'M 50 15 Q 67 12, 83 18',
  'M 83 18 C 95 28, 95 40, 83 50',
  'M 83 50 Q 67 54, 50 48',
  'M 50 48 Q 33 44, 17 51',
  'M 17 51 C 5 61, 5 73, 17 83',
  'M 17 83 Q 33 88, 50 85',
  'M 50 85 Q 67 80, 83 82',
];

export const MissionJourneyMap: React.FC<MissionJourneyMapProps> = ({
  missions,
  completedStepIds,
  completedMissionIds,
  activeMissionId,
  avatarId,
  onSelectMission,
}) => {
  const completedCount = completedMissionIds.length;
  const totalMissions = missions.length;
  const allComplete = completedCount === totalMissions;
  const avatar = getStudentAvatar(avatarId);

  // Primeira missão ainda não concluída é destacada como "Próxima Meta"
  const nextMission = missions.find((m) => !completedMissionIds.includes(m.id)) || null;

  const renderIcon = (icon: MissionDefinition['badgeIcon'], className: string) => {
    if (icon === 'planet') return <Compass className={className} />;
    if (icon === 'droplet') return <Droplets className={className} />;
    if (icon === 'shield') return <ShieldCheck className={className} />;
    if (icon === 'mountain') return <Mountain className={className} />;
    if (icon === 'globe') return <Globe className={className} />;
    if (icon === 'shapes') return <Boxes className={className} />;
    if (icon === 'calculator') return <Calculator className={className} />;
    return <Leaf className={className} />;
  };

  return (
    <div className="p-4 border-b border-slate-200 bg-slate-50/80">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span className="inline-flex items-center gap-1.5 text-slate-900">
          <Flag className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          Mapa de Missões
        </span>
        <span className="font-mono tabular-nums text-slate-600">
          {completedCount}/{totalMissions} concluídas
        </span>
      </div>

      {/* Trilha Visual Interativa com Ícones Conectados */}
      <div className="relative mt-2.5 h-[246px] w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
        {/* Camada SVG com a trilha conectando os ícones */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {SEGMENT_PATHS.map((d, idx) => {
            const mission = missions[idx];
            const segmentDone = mission ? completedMissionIds.includes(mission.id) : false;
            return (
              <g key={d}>
                {/* Base tracejada da trilha */}
                <path
                  d={d}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="2.2"
                  strokeDasharray="3.5 2.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Progresso sólido quando a missão anterior foi concluída */}
                {segmentDone && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Nós interativos das 4 Missões */}
        {missions.map((mission, idx) => {
          const coord = NODE_COORDS[idx];
          if (!coord) return null;

          const isDone = completedMissionIds.includes(mission.id);
          const isNextGoal = nextMission?.id === mission.id;
          const isFocused = activeMissionId === mission.id;

          const doneSteps = mission.steps.filter((s) => completedStepIds.includes(s.id)).length;
          const stepRatio = doneSteps / mission.steps.length;
          const ringCircumference = 2 * Math.PI * 20;
          const ringOffset = ringCircumference * (1 - stepRatio);

          return (
            <button
              key={mission.id}
              type="button"
              onClick={() => onSelectMission(mission.id)}
              aria-label={`${mission.title} — ${
                isDone ? 'Concluída' : isNextGoal ? 'Próxima meta' : 'A seguir'
              }`}
              style={{
                left: `${coord.x}%`,
                top: `${coord.y}%`,
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none"
            >
              <span className="relative inline-flex items-center justify-center w-11 h-11">
                {/* Anel SVG de progresso parcial dos passos da missão */}
                {!isDone && doneSteps > 0 && (
                  <svg
                    viewBox="0 0 44 44"
                    aria-hidden="true"
                    className="absolute inset-0 w-11 h-11 -rotate-90 pointer-events-none"
                  >
                    <circle
                      cx="22"
                      cy="22"
                      r="20"
                      fill="none"
                      stroke="#dbeafe"
                      strokeWidth="3"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="20"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                )}

                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-transform group-hover:scale-105 ${
                    isDone
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
                      : isNextGoal
                        ? 'bg-blue-700 border-blue-800 text-white ring-4 ring-blue-100 shadow-xs'
                        : 'bg-white border-slate-300 text-slate-500 group-hover:border-blue-400 group-hover:text-blue-700'
                  } ${isFocused ? 'ring-4 ring-amber-200' : ''}`}
                >
                  {renderIcon(mission.badgeIcon, 'w-4 h-4')}
                </span>

                {/* Selo de concluído no canto do ícone */}
                {isDone && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-400 border border-white text-slate-900 flex items-center justify-center"
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}

                {/* Avatar do aluno acompanhando a próxima meta na trilha */}
                {isNextGoal && (
                  <span
                    title={`Seu personagem: ${avatar.name}`}
                    className={`absolute -top-2 -right-2 w-5 h-5 rounded-full border border-white shadow-sm flex items-center justify-center ${avatar.bgClass} ${avatar.textClass}`}
                  >
                    {renderAvatarIcon(avatarId, 'w-3 h-3')}
                  </span>
                )}
              </span>

              <span
                className={`mt-0.5 text-[10px] leading-none font-semibold whitespace-nowrap ${
                  isDone
                    ? 'text-emerald-800'
                    : isNextGoal
                      ? 'text-blue-800'
                      : 'text-slate-600'
                }`}
              >
                {coord.shortLabel}
              </span>
            </button>
          );
        })}

        {/* Marco Final: Troféu Guardião da Ciência */}
        <div
          style={{
            left: `${TROPHY_COORD.x}%`,
            top: `${TROPHY_COORD.y}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
        >
          <span className="relative inline-flex">
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                allComplete
                  ? 'bg-amber-500 border-amber-600 text-white ring-4 ring-amber-100 shadow-sm'
                  : 'bg-amber-50/70 border-dashed border-amber-300 text-amber-500'
              }`}
            >
              <Trophy className="w-4 h-4" />
            </span>
            {allComplete && (
              <span
                title={`Seu personagem: ${avatar.name}`}
                className={`absolute -top-2 -right-2 w-5 h-5 rounded-full border border-white shadow-sm flex items-center justify-center ${avatar.bgClass} ${avatar.textClass}`}
              >
                {renderAvatarIcon(avatarId, 'w-3 h-3')}
              </span>
            )}
          </span>
          <span
            className={`mt-0.5 text-[10px] leading-none font-semibold whitespace-nowrap ${
              allComplete ? 'text-amber-800' : 'text-slate-500'
            }`}
          >
            {TROPHY_COORD.shortLabel}
          </span>
        </div>
      </div>

      {/* Resumo da Próxima Meta + Legenda Acessível (ícone + texto) */}
      <div className="mt-2.5 flex flex-col gap-1.5">
        <p className="text-xs text-slate-700 leading-snug">
          {nextMission ? (
            <>
              <strong className="text-blue-800">Próxima meta:</strong> {nextMission.title}
            </>
          ) : (
            <strong className="text-emerald-800">
              Jornada concluída! Você conquistou o Troféu Guardião da Ciência.
            </strong>
          )}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-600" />
            Concluída
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Flag className="w-3 h-3 text-blue-700" />
            Próxima meta
          </span>
          <span aria-hidden="true">·</span>
          <span>Toque em um ícone para ver</span>
        </div>
      </div>
    </div>
  );
};
