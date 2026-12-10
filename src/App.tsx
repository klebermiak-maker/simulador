import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Boxes,
  Calculator,
  CheckCircle2,
  Clapperboard,
  Compass,
  Cpu,
  Droplets,
  Globe,
  Home,
  Layers,
  Leaf,
  Lock,
  Mountain,
  Plus,
  RotateCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BrowserLoadingSkeleton } from './components/chrome/BrowserLoadingSkeleton';
import { BrowserViewportContent } from './components/chrome/BrowserViewportContent';
import { AvatarId, getStudentAvatar } from './components/gamification/avatars';
import { MissionCelebration } from './components/gamification/MissionCelebration';
import { MissionPanel } from './components/gamification/MissionPanel';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { TeacherSafetyModal } from './components/teacher/TeacherSafetyModal';
import { COMPUTING_MISSIONS } from './data/computingCurriculum';
import { CREATIVE_MISSIONS } from './data/creativeMissions';
import {
  EDUCATIONAL_SITES,
  maskPatternForLog,
  MISSIONS_DATA,
  resolveNavigationInput,
} from './data/safeFilter';
import {
  BlockLogEntry,
  BrowserTab,
  ComputingMission,
  FilterStrictness,
  MissionDefinition,
} from './types/browser';
import { playTone } from './utils/soundEffects';

const STORAGE_KEY = 'chrome_kids_escola_progress_v1';

interface SavedProgress {
  stars: number;
  completedStepIds: string[];
  completedMissionIds: string[];
  completedComputingIds: string[];
  startedComputingIds: string[];
  computingActivityDoneIds: string[];
  completedCreativeIds: string[];
  avatarId: AvatarId;
}

function createInitialTab(): BrowserTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'Nova Guia Segura',
    url: 'chrome://nova-guia',
    siteId: 'nova-guia',
    history: [
      {
        url: 'chrome://nova-guia',
        siteId: 'nova-guia',
        title: 'Nova Guia Segura',
      },
    ],
    historyIndex: 0,
  };
}

function createCineKidsTab(): BrowserTab {
  return {
    id: `tab-cine-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'Cine Kids IA',
    url: 'https://cine-kids.edu',
    siteId: 'cine-kids',
    history: [
      {
        url: 'chrome://nova-guia',
        siteId: 'nova-guia',
        title: 'Nova Guia Segura',
      },
      {
        url: 'https://cine-kids.edu',
        siteId: 'cine-kids',
        title: 'Cine Kids IA',
      },
    ],
    historyIndex: 1,
  };
}

function createSvgStudioTab(): BrowserTab {
  return {
    id: `tab-svg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'Estúdio SVG',
    url: 'https://estudio-svg.kids',
    siteId: 'estudio-svg',
    history: [
      {
        url: 'chrome://nova-guia',
        siteId: 'nova-guia',
        title: 'Nova Guia Segura',
      },
      {
        url: 'https://estudio-svg.kids',
        siteId: 'estudio-svg',
        title: 'Estúdio SVG',
      },
    ],
    historyIndex: 1,
  };
}

export default function App() {
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [
    createInitialTab(),
    createSvgStudioTab(),
    createCineKidsTab(),
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(() => '');
  const [omniboxValue, setOmniboxValue] = useState('https://cine-kids.edu');
  const [muted, setMuted] = useState(false);

  // Configurações do Professor & Filtro SafeSearch
  const [strictness, setStrictness] = useState<FilterStrictness>('estrito');
  const [allowedDomains, setAllowedDomains] = useState<string[]>(() =>
    EDUCATIONAL_SITES.map((s) => s.domain)
  );
  const [blockLogs, setBlockLogs] = useState<BlockLogEntry[]>([]);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);

  // Gamificação Pedagógica (compatível com progresso salvo anteriormente em localStorage)
  const [progress, setProgress] = useState<SavedProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedProgress>;
        if (
          typeof parsed.stars === 'number' &&
          Array.isArray(parsed.completedStepIds) &&
          Array.isArray(parsed.completedMissionIds)
        ) {
          return {
            stars: parsed.stars,
            completedStepIds: Array.from(new Set(parsed.completedStepIds)),
            completedMissionIds: Array.from(new Set(parsed.completedMissionIds)),
            completedComputingIds: Array.isArray(parsed.completedComputingIds)
              ? Array.from(new Set(parsed.completedComputingIds))
              : [],
            startedComputingIds: Array.isArray(parsed.startedComputingIds)
              ? Array.from(new Set(parsed.startedComputingIds))
              : [],
            computingActivityDoneIds: Array.isArray(parsed.computingActivityDoneIds)
              ? Array.from(new Set(parsed.computingActivityDoneIds))
              : [],
            completedCreativeIds: Array.isArray(parsed.completedCreativeIds)
              ? Array.from(new Set(parsed.completedCreativeIds))
              : [],
            avatarId: parsed.avatarId || 'astronauta',
          };
        }
      }
    } catch {
      // Ignora erro de armazenamento local
    }
    return {
      stars: 0,
      completedStepIds: [],
      completedMissionIds: [],
      completedComputingIds: [],
      startedComputingIds: [],
      computingActivityDoneIds: [],
      completedCreativeIds: [],
      avatarId: 'astronauta',
    };
  });

  const [missionsOpenDesktop, setMissionsOpenDesktop] = useState(true);
  const [missionsOpenMobile, setMissionsOpenMobile] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [celebratingMission, setCelebratingMission] = useState<MissionDefinition | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const loadTimerRef = useRef<number | null>(null);

  const triggerPageLoad = useCallback((durationMs = 340) => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
    }
    setIsPageLoading(true);
    loadTimerRef.current = window.setTimeout(() => {
      setIsPageLoading(false);
      loadTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (loadTimerRef.current !== null) {
        window.clearTimeout(loadTimerRef.current);
      }
    };
  }, []);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[tabs.length - 1] || tabs[0];

  useEffect(() => {
    if (!activeTabId && tabs.length > 0) {
      setActiveTabId(tabs[tabs.length - 1].id);
    }
  }, [activeTabId, tabs]);

  useEffect(() => {
    if (activeTab) {
      setOmniboxValue(activeTab.url);
    }
  }, [activeTab?.id, activeTab?.url]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Silencioso se localStorage estiver bloqueado
    }
  }, [progress]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const completeStep = useCallback(
    (stepId: string) => {
      setProgress((prev) => {
        if (prev.completedStepIds.includes(stepId)) return prev;
        playTone('step', muted);
        return {
          ...prev,
          stars: prev.stars + 5,
          completedStepIds: [...prev.completedStepIds, stepId],
        };
      });
    },
    [muted]
  );

  const handleCompleteQuiz = useCallback(
    (mission: MissionDefinition) => {
      setProgress((prev) => {
        if (prev.completedMissionIds.includes(mission.id)) return prev;
        playTone('badge', muted);
        const quizStepId = mission.steps[2]?.id;
        const nextSteps =
          quizStepId && !prev.completedStepIds.includes(quizStepId)
            ? [...prev.completedStepIds, quizStepId]
            : prev.completedStepIds;

        setCelebratingMission(mission);

        return {
          ...prev,
          stars: prev.stars + mission.starsReward,
          completedStepIds: nextSteps,
          completedMissionIds: [...prev.completedMissionIds, mission.id],
        };
      });
    },
    [muted]
  );

  const handleStartComputingMission = useCallback((missionId: string) => {
    setProgress((prev) => {
      if (prev.startedComputingIds.includes(missionId)) return prev;
      return {
        ...prev,
        startedComputingIds: [...prev.startedComputingIds, missionId],
      };
    });
  }, []);

  const handleCompleteComputingActivity = useCallback(
    (missionId: string) => {
      setProgress((prev) => {
        if (prev.computingActivityDoneIds.includes(missionId)) return prev;
        playTone('step', muted);
        return {
          ...prev,
          computingActivityDoneIds: [...prev.computingActivityDoneIds, missionId],
          startedComputingIds: prev.startedComputingIds.includes(missionId)
            ? prev.startedComputingIds
            : [...prev.startedComputingIds, missionId],
        };
      });
    },
    [muted]
  );

  const handleCompleteComputingMission = useCallback(
    (mission: ComputingMission) => {
      setProgress((prev) => {
        // Pontuação concedida apenas uma vez por ID estável de missão
        if (prev.completedComputingIds.includes(mission.id)) {
          setToastMessage(`Missão ${mission.code} refeita! Estrelas já foram creditadas anteriormente.`);
          return prev;
        }
        playTone('badge', muted);
        setToastMessage(`Missão ${mission.code} concluída! +${mission.starsReward} estrelas.`);
        return {
          ...prev,
          stars: prev.stars + mission.starsReward,
          completedComputingIds: [...prev.completedComputingIds, mission.id],
          computingActivityDoneIds: prev.computingActivityDoneIds.includes(mission.id)
            ? prev.computingActivityDoneIds
            : [...prev.computingActivityDoneIds, mission.id],
          startedComputingIds: prev.startedComputingIds.includes(mission.id)
            ? prev.startedComputingIds
            : [...prev.startedComputingIds, mission.id],
        };
      });
    },
    [muted]
  );

  const handleTriggerStudioConfetti = useCallback(
    (title: string, message: string) => {
      setCelebratingMission({
        id: `studio-celebration-${Date.now()}`,
        title,
        subject: 'Estúdio Criativo Chrome Kids',
        bnccCode: 'BNCC Computação',
        targetUrl: 'https://estudio-svg.kids',
        badgeName: 'Artista Digital',
        badgeIcon: 'shapes',
        starsReward: 0,
        description: message,
        steps: [],
        quizQuestion: '',
        quizOptions: [],
        correctOptionIndex: 0,
        quizExplanation: message,
      });
    },
    []
  );

  const handleCompleteCreativeMission = useCallback(
    (missionId: string) => {
      const creative = CREATIVE_MISSIONS.find((m) => m.id === missionId);
      if (!creative) return;
      setProgress((prev) => {
        if (prev.completedCreativeIds.includes(missionId)) {
          playTone('coin', muted);
          setToastMessage(`Missão "${creative.title}" já estava concluída!`);
          return prev;
        }
        playTone('victory', muted);
        window.setTimeout(() => playTone('coin', muted), 360);
        setToastMessage(
          `Missão concluída: ${creative.title}! +${creative.starsReward} estrelas!`
        );
        setCelebratingMission({
          id: creative.id,
          title: creative.title,
          subject: creative.tag,
          bnccCode: creative.bnccCode,
          targetUrl: creative.targetUrl,
          badgeName: creative.badgeName,
          badgeIcon: creative.tool === 'estudio-svg' ? 'shapes' : 'shield',
          starsReward: creative.starsReward,
          description: creative.description,
          steps: [],
          quizQuestion: '',
          quizOptions: [],
          correctOptionIndex: 0,
          quizExplanation: creative.description,
        });
        return {
          ...prev,
          stars: prev.stars + creative.starsReward,
          completedCreativeIds: [...prev.completedCreativeIds, missionId],
        };
      });
    },
    [muted]
  );

  const navigateActiveTab = useCallback(
    (rawInput: string) => {
      const resolution = resolveNavigationInput(rawInput, strictness, allowedDomains);

      if (resolution.siteId === 'bloqueado' && resolution.blockedDetails) {
        playTone('block', muted);
        const now = new Date();
        const timeStr = now.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        });
        setBlockLogs((prev) => [
          {
            id: `blk-${Date.now()}`,
            timestamp: timeStr,
            category: resolution.blockedDetails!.category,
            reasonTitle: resolution.blockedDetails!.reasonTitle,
            maskedPattern: maskPatternForLog(rawInput),
          },
          ...prev.slice(0, 19),
        ]);
      } else {
        playTone('click', muted);
      }

      if (resolution.siteId === 'seguranca-digital') completeStep('visit-safety');
      if (resolution.siteId === 'sistema-solar') completeStep('visit-solar');
      if (resolution.siteId === 'ciclo-agua') completeStep('visit-water');
      if (resolution.siteId === 'planta-3d') completeStep('visit-plant');
      if (resolution.siteId === 'relevo-3d') completeStep('visit-relevo');
      if (resolution.siteId === 'globo-3d') completeStep('visit-globo');
      if (resolution.siteId === 'solidos-3d') completeStep('visit-solidos');
      if (resolution.siteId === 'matematica-lab') completeStep('visit-matematica');

      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== activeTab.id) return tab;
          const slicedHistory = tab.history.slice(0, tab.historyIndex + 1);
          const nextEntry = {
            url: resolution.url,
            siteId: resolution.siteId,
            title: resolution.title,
            query: resolution.searchQuery,
            blocked: resolution.blockedDetails,
          };
          return {
            ...tab,
            title: resolution.title,
            url: resolution.url,
            siteId: resolution.siteId,
            searchQuery: resolution.searchQuery,
            blockedDetails: resolution.blockedDetails,
            history: [...slicedHistory, nextEntry],
            historyIndex: slicedHistory.length,
          };
        })
      );
      setOmniboxValue(resolution.url);
      triggerPageLoad(resolution.siteId === 'bloqueado' ? 220 : 320);
    },
    [activeTab.id, allowedDomains, completeStep, muted, strictness, triggerPageLoad]
  );

  const handleGoBack = () => {
    if (!activeTab || activeTab.historyIndex <= 0) return;
    playTone('click', muted);
    const nextIdx = activeTab.historyIndex - 1;
    const entry = activeTab.history[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              url: entry.url,
              siteId: entry.siteId,
              title: entry.title,
              searchQuery: entry.query,
              blockedDetails: entry.blocked,
            }
          : t
      )
    );
    triggerPageLoad(240);
  };

  const handleGoForward = () => {
    if (!activeTab || activeTab.historyIndex >= activeTab.history.length - 1) return;
    playTone('click', muted);
    const nextIdx = activeTab.historyIndex + 1;
    const entry = activeTab.history[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              historyIndex: nextIdx,
              url: entry.url,
              siteId: entry.siteId,
              title: entry.title,
              searchQuery: entry.query,
              blockedDetails: entry.blocked,
            }
          : t
      )
    );
    triggerPageLoad(240);
  };

  const handleNewTab = () => {
    if (tabs.length >= 4) {
      setToastMessage('Limite de 4 guias abertas para manter a tela organizada.');
      return;
    }
    playTone('click', muted);
    const newTab = createInitialTab();
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const handleCloseTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    playTone('click', muted);
    const idx = tabs.findIndex((t) => t.id === tabId);
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTab.id === tabId) {
      const fallback = remaining[Math.max(0, idx - 1)] || remaining[0];
      setActiveTabId(fallback.id);
    }
  };

  const handleOmniboxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!omniboxValue.trim()) {
      navigateActiveTab('busca://vazia');
      return;
    }
    navigateActiveTab(omniboxValue);
  };

  const handleToggleDomain = (domain: string) => {
    setAllowedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  const handleSelectAvatar = useCallback(
    (nextAvatarId: AvatarId) => {
      playTone('click', muted);
      const chosen = getStudentAvatar(nextAvatarId);
      setProgress((prev) => ({
        ...prev,
        avatarId: nextAvatarId,
      }));
      setToastMessage(`Personagem "${chosen.name}" escolhido para a sua jornada!`);
    },
    [muted]
  );

  const handleResetSession = () => {
    setProgress({
      stars: 0,
      completedStepIds: [],
      completedMissionIds: [],
      completedComputingIds: [],
      startedComputingIds: [],
      computingActivityDoneIds: [],
      completedCreativeIds: [],
      avatarId: 'astronauta',
    });
    setBlockLogs([]);
    const freshTab = createInitialTab();
    setTabs([freshTab]);
    setActiveTabId(freshTab.id);
    setTeacherModalOpen(false);
    setToastMessage('Sessão escolar reiniciada com segurança.');
  };

  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.history.length - 1;
  const isBlocked = activeTab.siteId === 'bloqueado';
  const isImmersiveExperience =
    activeTab.siteId === 'sistema-solar' ||
    activeTab.siteId === 'ciclo-agua' ||
    activeTab.siteId === 'planta-3d' ||
    activeTab.siteId === 'relevo-3d' ||
    activeTab.siteId === 'globo-3d' ||
    activeTab.siteId === 'solidos-3d' ||
    activeTab.siteId === 'matematica-lab';

  const totalMissions =
    MISSIONS_DATA.length + COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length;
  const totalCompletedMissions =
    progress.completedMissionIds.length +
    progress.completedComputingIds.length +
    progress.completedCreativeIds.length;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-200 text-slate-900 overflow-hidden">
      <OfflineIndicator />

      {/* 1. Barra Superior do Navegador Chrome Kids (Guias + Ações Escolares) */}
      <header className="bg-slate-200/95 pt-2 px-2 sm:px-3 flex items-end justify-between gap-2 border-b border-slate-300/80 select-none shrink-0">
        <div
          data-tour="tabs"
          className="flex items-end gap-1.5 min-w-0 flex-1 overflow-x-auto no-scrollbar"
        >
          <div className="hidden sm:flex items-center gap-2 px-2.5 pb-2 shrink-0">
            <div className="w-6 h-6 rounded-full bg-blue-700 flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-display text-sm font-bold text-slate-800 whitespace-nowrap">
              Chrome Kids
            </span>
          </div>

          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                tabIndex={0}
                onClick={() => {
                  playTone('click', muted);
                  setActiveTabId(tab.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveTabId(tab.id);
                  }
                }}
                className={`group flex items-center justify-between gap-2 min-w-[116px] max-w-[190px] min-h-[40px] px-3 py-1.5 rounded-t-xl text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'bg-slate-300/60 text-slate-700 hover:bg-slate-300'
                }`}
              >
                <span className="truncate">{tab.title}</span>
                {tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(tab.id, e)}
                    aria-label={`Fechar guia ${tab.title}`}
                    className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-900 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleNewTab}
            aria-label="Abrir nova guia segura"
            className="min-h-[40px] min-w-[40px] mb-0.5 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-300/70 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Controles Pedagógicos com Estrelas e Missões Concluídas separados */}
        <div className="flex items-center gap-1.5 pb-1.5 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={!muted}
            aria-label={muted ? 'Som no mudo. Toque para ativar sons educativos' : 'Som ativado. Toque para silenciar'}
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              muted
                ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-white'
                : 'bg-white border-emerald-300 text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />}
            <span className="hidden xl:inline">{muted ? 'Mudo' : 'Som Ativado'}</span>
          </button>

          <button
            type="button"
            data-tour="missions-trigger"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMissionsOpenMobile((v) => !v);
              } else {
                setMissionsOpenDesktop((v) => !v);
              }
            }}
            aria-label={`Abrir Diário de Missões: ${progress.stars} estrelas e ${totalCompletedMissions} de ${totalMissions} missões concluídas`}
            className="hidden sm:inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-100 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
              <span className="font-mono tabular-nums">{progress.stars}</span>
              <span>estrelas</span>
            </span>
            <span aria-hidden="true" className="text-amber-700">·</span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span className="font-mono tabular-nums">
                {totalCompletedMissions} de {totalMissions}
              </span>
              <span className="hidden xl:inline">missões concluídas</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTeacherModalOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Shield className="w-3.5 h-3.5 text-sky-300" />
            <span className="hidden md:inline">Modo Professor</span>
            <span className="md:hidden">Escudo</span>
          </button>
        </div>
      </header>

      {/* 2. Barra de Navegação e Omnibox */}
      <div className="bg-white border-b border-slate-200 px-2.5 sm:px-4 py-2 flex items-center gap-2 shrink-0">
        <div data-tour="nav-buttons" className="hidden sm:flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleGoBack}
            disabled={!canGoBack}
            aria-label="Voltar página"
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleGoForward}
            disabled={!canGoForward}
            aria-label="Avançar página"
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigateActiveTab(activeTab.url)}
            aria-label="Recarregar página"
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RotateCw className={`w-4 h-4 ${isPageLoading ? 'animate-spin text-blue-700' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => navigateActiveTab('chrome://nova-guia')}
            aria-label="Página inicial segura"
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        <form data-tour="omnibox" onSubmit={handleOmniboxSubmit} className="flex-1 min-w-0 flex items-center gap-2">
          <div
            className={`flex-1 min-w-0 flex items-center gap-2 rounded-full border px-3.5 min-h-[44px] transition-colors ${
              isBlocked
                ? 'bg-rose-50 border-rose-300'
                : 'bg-slate-100 border-slate-200 focus-within:bg-white focus-within:border-blue-600'
            }`}
          >
            {isBlocked ? (
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
            )}

            <input
              type="text"
              value={omniboxValue}
              onChange={(e) => setOmniboxValue(e.target.value)}
              onFocus={(e) => e.target.select()}
              aria-label="Endereço do site ou busca segura"
              placeholder="Digite um tema (ex: sistema solar, frações, computação) ou endereço seguro..."
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-mono text-slate-900 focus:outline-none"
            />

            <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-emerald-800 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              Busca Segura
            </span>
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-full bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            Ir
          </button>
        </form>
      </div>

      {/* 3. Barra de Favoritos Educativos */}
      <nav
        data-tour="bookmarks"
        aria-label="Favoritos da escola"
        className="bg-white border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0"
      >
        {[
          {
            label: 'Missões de Computação',
            url: 'https://computacao.escola/trilhas',
            icon: Cpu,
          },
          {
            label: '🎨 Estúdio SVG',
            url: 'https://estudio-svg.kids',
            icon: Layers,
          },
          {
            label: '🎬 Cine Kids IA',
            url: 'https://cine-kids.edu',
            icon: Clapperboard,
          },
          {
            label: 'Sistema Solar',
            url: 'https://ciencias.escola/sistema-solar',
            icon: Compass,
          },
          {
            label: 'Ciclo da Água',
            url: 'https://agua.escola/ciclo-3d',
            icon: Droplets,
          },
          {
            label: 'Plantas & Luz',
            url: 'https://botanica.escola/planta-3d',
            icon: Leaf,
          },
          {
            label: 'Relevo & Vulcão',
            url: 'https://relevo.escola/relevo-3d',
            icon: Mountain,
          },
          {
            label: 'Globo Terrestre',
            url: 'https://globo.escola/globo-3d',
            icon: Globe,
          },
          {
            label: 'Sólidos 3D',
            url: 'https://geometria.escola/solidos-3d',
            icon: Boxes,
          },
          {
            label: 'Frações & Base 10',
            url: 'https://matematica.escola/laboratorio',
            icon: Calculator,
          },
          {
            label: 'Biomas do Brasil',
            url: 'https://enciclopedia.escola/biomas',
            icon: BookOpen,
          },
          {
            label: 'Detetive Digital',
            url: 'https://seguranca.escola/dicas',
            icon: ShieldCheck,
          },
        ].map((bm) => {
          const Icon = bm.icon;
          const active = activeTab.url === bm.url;
          return (
            <button
              key={bm.url}
              type="button"
              onClick={() => navigateActiveTab(bm.url)}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-blue-50 text-blue-800 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {bm.label}
            </button>
          );
        })}
      </nav>

      {/* 4. Área Principal do Navegador + Painel Lateral de Missões */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <main
          className={
            isImmersiveExperience
              ? 'flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50 pb-14 sm:pb-0'
              : 'flex-1 overflow-y-auto bg-slate-50 pb-16 sm:pb-6'
          }
        >
          {isPageLoading ? (
            <BrowserLoadingSkeleton targetSiteId={activeTab.siteId} />
          ) : (
            <BrowserViewportContent
              siteId={activeTab.siteId}
              searchQuery={activeTab.searchQuery}
              blockedDetails={activeTab.blockedDetails}
              allowedDomains={allowedDomains}
              muted={muted}
              onNavigate={navigateActiveTab}
              onGoBack={handleGoBack}
              canGoBack={canGoBack}
              onCompleteStep={completeStep}
              onCompleteClassicMission={handleCompleteQuiz}
              completedClassicMissionIds={progress.completedMissionIds}
              completedComputingIds={progress.completedComputingIds}
              startedComputingIds={progress.startedComputingIds}
              computingActivityDoneIds={progress.computingActivityDoneIds}
              completedCreativeIds={progress.completedCreativeIds}
              onStartComputingMission={handleStartComputingMission}
              onCompleteComputingActivity={handleCompleteComputingActivity}
              onCompleteComputingMission={handleCompleteComputingMission}
              onCompleteCreativeMission={handleCompleteCreativeMission}
              onTriggerConfetti={handleTriggerStudioConfetti}
            />
          )}
        </main>

        {/* Painel de Missões Desktop */}
        {missionsOpenDesktop && (
          <div className="hidden lg:block w-88 xl:w-96 h-full shrink-0">
            <MissionPanel
              completedStepIds={progress.completedStepIds}
              completedMissionIds={progress.completedMissionIds}
              completedComputingIds={progress.completedComputingIds}
              completedCreativeIds={progress.completedCreativeIds}
              stars={progress.stars}
              avatarId={progress.avatarId}
              onSelectAvatar={handleSelectAvatar}
              onNavigateToUrl={navigateActiveTab}
              onCompleteQuiz={handleCompleteQuiz}
            />
          </div>
        )}

        {/* Drawer Mobile / Tablet de Missões */}
        {missionsOpenMobile && (
          <div className="fixed inset-0 z-40 lg:hidden flex justify-end bg-slate-900/50">
            <div className="w-full max-w-md h-full bg-white shadow-2xl">
              <MissionPanel
                completedStepIds={progress.completedStepIds}
                completedMissionIds={progress.completedMissionIds}
                completedComputingIds={progress.completedComputingIds}
                completedCreativeIds={progress.completedCreativeIds}
                stars={progress.stars}
                avatarId={progress.avatarId}
                onSelectAvatar={handleSelectAvatar}
                onNavigateToUrl={navigateActiveTab}
                onCompleteQuiz={handleCompleteQuiz}
                onCloseMobile={() => setMissionsOpenMobile(false)}
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. Barra Mobile na Zona do Polegar (<= 15% altura) */}
      <div
        data-tour="mobile-nav"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white border-t border-slate-200 grid grid-cols-4 items-center px-2"
      >
        <button
          type="button"
          onClick={() => navigateActiveTab('chrome://nova-guia')}
          className="min-h-[44px] flex flex-col items-center justify-center text-slate-700 hover:text-blue-700"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Início</span>
        </button>

        <button
          type="button"
          onClick={handleGoBack}
          disabled={!canGoBack}
          className="min-h-[44px] flex flex-col items-center justify-center text-slate-700 disabled:opacity-35"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Voltar</span>
        </button>

        <button
          type="button"
          data-tour="mobile-missions"
          onClick={() => setMissionsOpenMobile(true)}
          aria-label={`Missões: ${totalCompletedMissions} de ${totalMissions} concluídas e ${progress.stars} estrelas`}
          className="min-h-[44px] flex flex-col items-center justify-center text-amber-800"
        >
          <Award className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5 tabular-nums">
            {totalCompletedMissions}/{totalMissions} · {progress.stars}★
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTeacherModalOpen(true)}
          className="min-h-[44px] flex flex-col items-center justify-center text-slate-700"
        >
          <Shield className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Professor</span>
        </button>
      </div>

      {/* Notificação discreta com aria-live */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 sm:bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 border border-slate-700 max-w-[92vw]"
        >
          <Award className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Celebração com confete ao concluir missão */}
      <MissionCelebration
        mission={celebratingMission}
        avatarId={progress.avatarId}
        allMissionsCompleted={progress.completedMissionIds.length >= MISSIONS_DATA.length}
        onDismiss={() => setCelebratingMission(null)}
      />

      {/* Modal do Professor / Responsável (LGPD, Segurança & Mapa Pedagógico BNCC) */}
      <TeacherSafetyModal
        isOpen={teacherModalOpen}
        onClose={() => setTeacherModalOpen(false)}
        strictness={strictness}
        onChangeStrictness={setStrictness}
        allowedDomains={allowedDomains}
        onToggleDomain={handleToggleDomain}
        blockLogs={blockLogs}
        onResetSession={handleResetSession}
        completedComputingIds={progress.completedComputingIds}
        startedComputingIds={progress.startedComputingIds}
        completedClassicMissionIds={progress.completedMissionIds}
      />
    </div>
  );
}
