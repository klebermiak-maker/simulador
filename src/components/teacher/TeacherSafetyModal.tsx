import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clapperboard,
  Compass,
  Cpu,
  Globe,
  KeyRound,
  Layers,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { BlockLogEntry, FilterStrictness, SchoolYear } from '../../types/browser';
import { EDUCATIONAL_SITES } from '../../data/safeFilter';
import {
  COMPUTING_MISSIONS,
  getMissionsByYear,
  getStageSkillSummary,
  SCHOOL_YEARS,
} from '../../data/computingCurriculum';
import { handleTablistKeyDown } from '../../utils/keyboardNav';

interface TeacherSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  strictness: FilterStrictness;
  onChangeStrictness: (next: FilterStrictness) => void;
  allowedDomains: string[];
  onToggleDomain: (domain: string) => void;
  blockLogs: BlockLogEntry[];
  completedComputingIds: string[];
  inProgressComputingIds: string[];
  teacherCatalogMode: boolean;
  onToggleTeacherCatalogMode: (next: boolean) => void;
  onOpenSiteInTeacherMode: (url: string, missionId?: string) => void;
  onResetProgress: () => void;
}

const TEACHER_PIN = '1234';
type TeacherTab = 'catalogo' | 'bncc' | 'filtros';

const QUICK_LABS = [
  { label: '🎨 Estúdio SVG (Camadas)', url: 'https://estudio-svg.kids', kind: 'Oficina' },
  { label: '🎬 Cine Kids IA (60fps)', url: 'https://cine-kids.edu', kind: 'Oficina' },
  { label: '🌿 Biomas do Brasil (6 biomas)', url: 'https://enciclopedia.escola/biomas', kind: 'Enciclopédia' },
  { label: '🌍 Globo Terrestre 3D/2D', url: 'https://globo.escola/globo-3d', kind: 'Lab 3D/2D' },
  { label: '🪐 Sistema Solar 3D/2D', url: 'https://ciencias.escola/sistema-solar', kind: 'Lab 3D/2D' },
  { label: '💧 Ciclo da Água 3D/2D', url: 'https://agua.escola/ciclo-3d', kind: 'Lab 3D/2D' },
  { label: '🌱 Plantas & Luz 3D/2D', url: 'https://botanica.escola/planta-3d', kind: 'Lab 3D/2D' },
  { label: '🌋 Relevo & Vulcão 3D/2D', url: 'https://relevo.escola/relevo-3d', kind: 'Lab 3D/2D' },
  { label: '🔷 Sólidos 3D/2D', url: 'https://geometria.escola/solidos-3d', kind: 'Lab 3D/2D' },
  { label: '➗ MatLab Kids (Frações)', url: 'https://matematica.escola/laboratorio', kind: 'Lab 2D' },
  { label: '🛡️ Segurança Digital', url: 'https://seguranca.escola/dicas', kind: 'Cidadania' },
];

export const TeacherSafetyModal: React.FC<TeacherSafetyModalProps> = ({
  isOpen,
  onClose,
  strictness,
  onChangeStrictness,
  allowedDomains,
  onToggleDomain,
  blockLogs,
  completedComputingIds,
  inProgressComputingIds,
  teacherCatalogMode,
  onToggleTeacherCatalogMode,
  onOpenSiteInTeacherMode,
  onResetProgress,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<TeacherTab>('catalogo');
  const [selectedCatalogYear, setSelectedCatalogYear] = useState<SchoolYear>(1);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === TEACHER_PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleClose = () => {
    setPinInput('');
    setPinError(false);
    setConfirmReset(false);
    onClose();
  };

  const tabs: { id: TeacherTab; label: string }[] = [
    { id: 'catalogo', label: 'Catálogo, Oficinas e Labs' },
    { id: 'bncc', label: 'Mapa BNCC (41 missões)' },
    { id: 'filtros', label: 'Filtros e Privacidade' },
  ];

  const catalogMissions = getMissionsByYear(selectedCatalogYear);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Professor e Configurações de Segurança Escolar"
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Modo Professor &amp; Catálogo Completo
              </h2>
              <p className="text-xs text-slate-600">
                Acesso às 41 missões BNCC, oficinas criativas, laboratórios 3D/2D e segurança escolar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar Modo Professor"
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-200 text-slate-600 inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-5">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="max-w-sm mx-auto py-6 space-y-4 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Acesso restrito ao educador
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Digite o PIN da sala para acessar o catálogo completo, oficinas (Estúdio SVG e Cine Kids IA), laboratórios 3D/2D e filtros.
                  (PIN padrão desta demonstração: <strong className="font-mono text-slate-900">1234</strong>)
                </p>
              </div>

              <div className="space-y-2 text-left">
                <label htmlFor="teacher-pin" className="text-xs font-semibold text-slate-700 block">
                  PIN do Professor
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="teacher-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      setPinError(false);
                    }}
                    placeholder="Digite 1234"
                    className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-600"
                    autoFocus
                  />
                </div>
                {pinError && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    PIN incorreto. Use 1234 para testar o Modo Professor.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors"
              >
                Desbloquear Painel do Professor
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Abas do Modo Professor */}
              <div
                role="tablist"
                aria-label="Seções do Modo Professor"
                className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
              >
                {tabs.map((tab, idx) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) =>
                      handleTablistKeyDown(e, idx, tabs.length, (nextIdx) =>
                        setActiveTab(tabs[nextIdx].id)
                      )
                    }
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                      activeTab === tab.id
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* ABA 1: CATÁLOGO COMPLETO, OFICINAS E LABORATÓRIOS */}
              {activeTab === 'catalogo' && (
                <div className="space-y-5">
                  <div className="rounded-xl border-2 border-teal-200 bg-teal-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 max-w-lg">
                      <p className="text-sm font-bold text-teal-950 flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-teal-700" />
                        <span>Navegação Livre do Professor (Catálogo Completo)</span>
                      </p>
                      <p className="text-xs text-teal-900">
                        Quando ativo, libera todos os 5 anos, favoritos de oficinas e laboratórios na janela principal sem apagar o ano escolar escolhido pelo aluno.
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={teacherCatalogMode}
                      onClick={() => onToggleTeacherCatalogMode(!teacherCatalogMode)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                        teacherCatalogMode
                          ? 'bg-teal-700 text-white hover:bg-teal-800'
                          : 'bg-white border border-teal-400 text-teal-900 hover:bg-teal-100'
                      }`}
                    >
                      {teacherCatalogMode ? 'Modo Catálogo Ativo ✓' : 'Ativar Catálogo Completo'}
                    </button>
                  </div>

                  {/* Oficinas e Laboratórios 3D/2D */}
                  <div className="space-y-2.5">
                    <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>Abrir Oficinas e Laboratórios Diretamente</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {QUICK_LABS.map((lab) => (
                        <button
                          key={lab.url}
                          type="button"
                          onClick={() => {
                            onOpenSiteInTeacherMode(lab.url);
                            handleClose();
                          }}
                          className="min-h-[48px] text-left rounded-xl border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 px-3 py-2 transition-colors"
                        >
                          <p className="text-xs font-bold text-slate-900">{lab.label}</p>
                          <p className="text-[11px] text-slate-500">{lab.kind}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Catálogo completo das 41 missões por ano */}
                  <div className="space-y-3 pt-2 border-t border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-blue-700" />
                        <span>Catálogo Completo das 41 Missões BNCC</span>
                      </h3>
                      <div
                        role="tablist"
                        aria-label="Filtrar catálogo de missões por ano"
                        className="flex flex-wrap gap-1.5"
                      >
                        {SCHOOL_YEARS.map((item, idx) => (
                          <button
                            key={item.year}
                            type="button"
                            role="tab"
                            aria-selected={selectedCatalogYear === item.year}
                            onClick={() => setSelectedCatalogYear(item.year)}
                            onKeyDown={(e) =>
                              handleTablistKeyDown(e, idx, SCHOOL_YEARS.length, (nextIdx) =>
                                setSelectedCatalogYear(SCHOOL_YEARS[nextIdx].year)
                              )
                            }
                            className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-bold border ${
                              selectedCatalogYear === item.year
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                      {catalogMissions.map((mission) => {
                        const done = completedComputingIds.includes(mission.id);
                        return (
                          <button
                            key={mission.id}
                            type="button"
                            onClick={() => {
                              onOpenSiteInTeacherMode(
                                `https://computacao.escola/trilhas?missao=${mission.id}`,
                                mission.id
                              );
                              handleClose();
                            }}
                            className="min-h-[52px] text-left rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 p-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-mono font-bold text-blue-800">
                                {mission.code} · {mission.stageSkill}
                              </p>
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {mission.title}
                              </p>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                                done
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-white text-slate-600 border border-slate-200'
                              }`}
                            >
                              {done ? 'Feita' : 'Abrir'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 2: MAPA BNCC */}
              {activeTab === 'bncc' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-700" />
                        <span>Mapa BNCC Computação — 1º ao 5º Ano</span>
                      </h3>
                      <span className="text-xs font-bold text-blue-900 tabular-nums">
                        {completedComputingIds.length} concluídas · {inProgressComputingIds.length} em andamento · {COMPUTING_MISSIONS.length} no total
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {SCHOOL_YEARS.map((y) => {
                        const list = COMPUTING_MISSIONS.filter((m) => m.year === y.year);
                        const done = list.filter((m) => completedComputingIds.includes(m.id)).length;
                        return (
                          <div
                            key={y.year}
                            className="rounded-lg bg-white border border-blue-200 p-2"
                          >
                            <p className="text-[11px] font-bold text-slate-900">{y.label}</p>
                            <p className="text-xs font-mono font-bold text-blue-800 tabular-nums">
                              {done}/{list.length}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                        Resumo das 9 habilidades gerais de etapa (EF15CO01–EF15CO09)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1">
                        {getStageSkillSummary().map(({ skill, missions }) => {
                          const done = missions.filter((m) =>
                            completedComputingIds.includes(m.id)
                          ).length;
                          return (
                            <div
                              key={skill.code}
                              className="rounded-lg border border-blue-100 bg-white px-2.5 py-2 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-mono font-bold text-blue-800 text-[11px]">
                                  {skill.code}
                                </p>
                                <p className="text-slate-700 truncate">{skill.title}</p>
                              </div>
                              <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                                {done}/{missions.length}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 3: FILTROS, PRIVACIDADE E RESET */}
              {activeTab === 'filtros' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-950 space-y-1">
                    <p className="font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                      <span>Privacidade escolar (LGPD para crianças)</span>
                    </p>
                    <p className="leading-relaxed text-teal-900">
                      Este navegador educativo não solicita nome, e-mail ou login dos estudantes. O progresso e o ano escolar ficam salvos apenas no aparelho local.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Nível do Escudo SafeSearch
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => onChangeStrictness('estrito')}
                        className={`min-h-[64px] text-left rounded-xl border p-3.5 transition-all ${
                          strictness === 'estrito'
                            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-100'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-sm font-bold text-slate-900">
                          Estrito (Recomendado · 1º ao 5º ano)
                        </p>
                        <p className="text-xs text-slate-600 mt-1">
                          Permite apenas domínios educativos verificados e bloqueia qualquer URL externa.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onChangeStrictness('guiado')}
                        className={`min-h-[64px] text-left rounded-xl border p-3.5 transition-all ${
                          strictness === 'guiado'
                            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-100'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-sm font-bold text-slate-900">
                          Guiado com Busca Escolar
                        </p>
                        <p className="text-xs text-slate-600 mt-1">
                          Mantém bloqueio de conteúdo impróprio e links suspeitos com buscas educativas guiadas.
                        </p>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-blue-700" />
                      <span>Portais Educativos Liberados</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {EDUCATIONAL_SITES.map((site) => {
                        const enabled = allowedDomains.includes(site.domain);
                        return (
                          <label
                            key={site.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {site.shortTitle}
                              </p>
                              <p className="text-[11px] font-mono text-slate-500 truncate">
                                {site.domain}
                              </p>
                            </div>
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={() => onToggleDomain(site.domain)}
                              className="w-4 h-4 accent-blue-700 shrink-0"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      <span>Registro Anonimizado de Bloqueios ({blockLogs.length})</span>
                    </h3>
                    {blockLogs.length === 0 ? (
                      <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
                        Nenhum bloqueio registrado nesta sessão escolar.
                      </p>
                    ) : (
                      <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto">
                        {blockLogs.map((log) => (
                          <div
                            key={log.id}
                            className="px-3.5 py-2 text-xs flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-slate-800 truncate">{log.reasonTitle}</p>
                              <p className="text-[11px] text-slate-500 font-mono">
                                Padrão mascarado: {log.maskedPattern}
                              </p>
                            </div>
                            <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                              {log.timestamp}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reiniciar progresso da estação</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-rose-700">
                          Confirmar limpeza?
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onResetProgress();
                            setConfirmReset(false);
                          }}
                          className="min-h-[38px] px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                        >
                          Sim, limpar tudo
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="min-h-[38px] px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleClose}
                      className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      Concluir e Fechar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
