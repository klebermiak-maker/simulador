import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  GraduationCap,
  Home,
  Layers,
  Leaf,
  Lock,
  Moon,
  Mountain,
  Music,
  Plus,
  RotateCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BrowserLoadingSkeleton } from './components/chrome/BrowserLoadingSkeleton';
import { BrowserViewportContent } from './components/chrome/BrowserViewportContent';
import { YearSelectorGate } from './components/chrome/YearSelectorGate';
import { AvatarId } from './components/gamification/avatars';
import {
  MissionCelebration,
  YearCelebrationSummary,
} from './components/gamification/MissionCelebration';
import { MissionPanel } from './components/gamification/MissionPanel';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { TeacherSafetyModal } from './components/teacher/TeacherSafetyModal';
import { COMPUTING_MISSIONS, getMissionsByYear } from './data/computingCurriculum';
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
  SchoolYear,
} from './types/browser';
import { handleTablistKeyDown } from './utils/keyboardNav';
import {
  clearAllMissionDrafts,
  isValidSchoolYear,
  loadSavedSchoolYear,
  loadSavedTheme,
  PROGRESS_STORAGE_KEY,
  saveSchoolYear,
  saveTheme,
  STUDENT_YEAR_STORAGE_KEY,
  SVG_NOTEBOOK_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './utils/missionDraftStorage';
import {
  isValidSoundPack,
  loadSavedSoundPack,
  playTone,
  saveSoundPack,
  setActiveSoundPack,
  setGlobalMuted,
  SOUND_PACK_STORAGE_KEY,
  SOUND_PACKS,
  SoundPackId,
} from './utils/soundEffects';

interface SavedProgress {
  stars: number;
  starsByYear: Record<SchoolYear, number>;
  completedStepIds: string[];
  completedMissionIds: string[];
  completedComputingIds: string[];
  startedComputingIds: string[];
  computingActivityDoneIds: string[];
  completedCreativeIds: string[];
  avatarId: AvatarId;
}

function createEmptyStarsByYear(): Record<SchoolYear, number> {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

function computeStarsByYearFromCompleted(
  completedComputingIds: string[]
): Record<SchoolYear, number> {
  const totals = createEmptyStarsByYear();
  for (const mission of COMPUTING_MISSIONS) {
    if (completedComputingIds.includes(mission.id)) {
      totals[mission.year] += mission.starsReward;
    }
  }
  return totals;
}

function createEmptyProgress(): SavedProgress {
  return {
    stars: 0,
    starsByYear: createEmptyStarsByYear(),
    completedStepIds: [],
    completedMissionIds: [],
    completedComputingIds: [],
    startedComputingIds: [],
    computingActivityDoneIds: [],
    completedCreativeIds: [],
    avatarId: 'astronauta',
  };
}

function parseSavedProgress(raw: string | null): SavedProgress {
  if (!raw) return createEmptyProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    if (
      typeof parsed.stars === 'number' &&
      Array.isArray(parsed.completedStepIds) &&
      Array.isArray(parsed.completedMissionIds)
    ) {
      const completedComputingIds = Array.isArray(parsed.completedComputingIds)
        ? Array.from(new Set(parsed.completedComputingIds))
        : [];
      const fallbackByYear = computeStarsByYearFromCompleted(completedComputingIds);
      const rawByYear = parsed.starsByYear;
      const starsByYear: Record<SchoolYear, number> = {
        1: typeof rawByYear?.[1] === 'number' ? rawByYear[1] : fallbackByYear[1],
        2: typeof rawByYear?.[2] === 'number' ? rawByYear[2] : fallbackByYear[2],
        3: typeof rawByYear?.[3] === 'number' ? rawByYear[3] : fallbackByYear[3],
        4: typeof rawByYear?.[4] === 'number' ? rawByYear[4] : fallbackByYear[4],
        5: typeof rawByYear?.[5] === 'number' ? rawByYear[5] : fallbackByYear[5],
      };

      return {
        stars: parsed.stars,
        starsByYear,
        completedStepIds: Array.from(new Set(parsed.completedStepIds)),
        completedMissionIds: Array.from(new Set(parsed.completedMissionIds)),
        completedComputingIds,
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
  } catch {
    // Ignora JSON inválido no armazenamento local
  }
  return createEmptyProgress();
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

function createComputingTrackTab(year: SchoolYear | null): BrowserTab {
  const title = year ? `Desafios do ${year}º ano` : 'Missões de Computação';
  return {
    id: `tab-comp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    url: 'https://computacao.escola/trilhas',
    siteId: 'trilhas-computacao',
    history: [
      {
        url: 'https://computacao.escola/trilhas',
        siteId: 'trilhas-computacao',
        title,
      },
    ],
    historyIndex: 0,
  };
}

const TEACHER_BOOKMARKS = [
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
];

export default function App() {
  const [selectedYear, setSelectedYear] = useState<SchoolYear | null>(() => loadSavedSchoolYear());
  const [teacherCatalogMode, setTeacherCatalogMode] = useState(false);

  const [tabs, setTabs] = useState<BrowserTab[]>(() => [
    createComputingTrackTab(loadSavedSchoolYear()),
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('');
  const [omniboxValue, setOmniboxValue] = useState('https://computacao.escola/trilhas');
  const [muted, setMuted] = useState(false);
  const [soundPack, setSoundPack] = useState<SoundPackId>(() => loadSavedSoundPack());
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => loadSavedTheme() === 'dark');
  const soundMenuRef = useRef<HTMLDivElement | null>(null);

  // Solicitação direta de missão (ex.: clique no Diário, Busca ou URL direta) e aviso de outro ano
  const [requestedMissionId, setRequestedMissionId] = useState<string | null>(null);
  const [requestedRedo, setRequestedRedo] = useState(false);
  const [crossYearNotice, setCrossYearNotice] = useState<string | null>(null);

  // Configurações do Professor & Filtro SafeSearch
  const [strictness, setStrictness] = useState<FilterStrictness>('estrito');
  const [allowedDomains, setAllowedDomains] = useState<string[]>(() =>
    EDUCATIONAL_SITES.map((s) => s.domain)
  );
  const [blockLogs, setBlockLogs] = useState<BlockLogEntry[]>([]);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);

  // Gamificação Pedagógica com preservação por ano e sincronização entre guias
  const [progress, setProgress] = useState<SavedProgress>(() => {
    try {
      return parseSavedProgress(window.localStorage.getItem(PROGRESS_STORAGE_KEY));
    } catch {
      return createEmptyProgress();
    }
  });

  const lastWrittenProgressRef = useRef<string | null>(null);

  const [missionsOpen, setMissionsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [celebratingMission, setCelebratingMission] = useState<MissionDefinition | null>(null);
  const [celebratedYear, setCelebratedYear] = useState<YearCelebrationSummary | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const loadTimerRef = useRef<number | null>(null);

  const triggerPageLoad = useCallback((durationMs = 260) => {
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

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    if (!activeTabId && tabs.length > 0) {
      setActiveTabId(tabs[0].id);
    }
  }, [activeTabId, tabs]);

  useEffect(() => {
    if (activeTab) {
      setOmniboxValue(activeTab.url);
    }
  }, [activeTab?.id, activeTab?.url]);

  // Persistência em localStorage sem loop de escrita
  useEffect(() => {
    try {
      const serialized = JSON.stringify(progress);
      if (serialized !== lastWrittenProgressRef.current) {
        lastWrittenProgressRef.current = serialized;
        window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
      }
    } catch {
      // Silencioso se localStorage estiver bloqueado
    }
  }, [progress]);

  // Aplica classe .dark no documento e atualiza cor da barra PWA
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    root.dataset.theme = darkMode ? 'dark' : 'light';
    saveTheme(darkMode ? 'dark' : 'light');

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', darkMode ? '#0f172a' : '#1d4ed8');
    }
  }, [darkMode]);

  const handleToggleDarkMode = useCallback(() => {
    playTone('click', muted);
    setDarkMode((prev) => !prev);
  }, [muted]);

  // Sincroniza estado global de mudo e estilo de som
  useEffect(() => {
    setGlobalMuted(muted);
  }, [muted]);

  useEffect(() => {
    setActiveSoundPack(soundPack);
    saveSoundPack(soundPack);
  }, [soundPack]);

  // Fecha o menu de sons ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!soundMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (soundMenuRef.current && !soundMenuRef.current.contains(event.target as Node)) {
        setSoundMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSoundMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [soundMenuOpen]);

  const handleSelectSoundPack = useCallback(
    (nextPack: SoundPackId) => {
      setSoundPack(nextPack);
      setActiveSoundPack(nextPack);
      saveSoundPack(nextPack);
      if (muted) {
        setMuted(false);
        setGlobalMuted(false);
      }
      playTone('success', false, nextPack);
    },
    [muted]
  );

  // Sincronização em tempo real entre múltiplas guias abertas no mesmo navegador
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PROGRESS_STORAGE_KEY && event.newValue !== null) {
        if (event.newValue === lastWrittenProgressRef.current) return;
        lastWrittenProgressRef.current = event.newValue;
        setProgress(parseSavedProgress(event.newValue));
      } else if (event.key === STUDENT_YEAR_STORAGE_KEY) {
        if (event.newValue === null) {
          setSelectedYear(null);
        } else {
          const parsed = Number(event.newValue);
          if (isValidSchoolYear(parsed)) {
            setSelectedYear(parsed);
          }
        }
      } else if (event.key === THEME_STORAGE_KEY) {
        if (event.newValue === 'dark' || event.newValue === 'light') {
          setDarkMode(event.newValue === 'dark');
        }
      } else if (event.key === SOUND_PACK_STORAGE_KEY) {
        if (isValidSoundPack(event.newValue)) {
          setSoundPack(event.newValue);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const inProgressComputingIds = useMemo(
    () =>
      progress.startedComputingIds.filter((id) => !progress.completedComputingIds.includes(id)),
    [progress.completedComputingIds, progress.startedComputingIds]
  );

  const effectiveYear: SchoolYear = selectedYear ?? 1;
  const currentYearMissions = useMemo(
    () => getMissionsByYear(effectiveYear),
    [effectiveYear]
  );
  const completedInCurrentYear = useMemo(
    () =>
      currentYearMissions.filter((m) => progress.completedComputingIds.includes(m.id)).length,
    [currentYearMissions, progress.completedComputingIds]
  );
  const currentYearStars = progress.starsByYear[effectiveYear] ?? 0;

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
        return {
          ...prev,
          computingActivityDoneIds: [...prev.computingActivityDoneIds, missionId],
          startedComputingIds: prev.startedComputingIds.includes(missionId)
            ? prev.startedComputingIds
            : [...prev.startedComputingIds, missionId],
        };
      });
    },
    []
  );

  const triggerYearCompleteCelebration = useCallback(
    (year: SchoolYear) => {
      const yearList = getMissionsByYear(year);
      const totalStars = yearList.reduce((acc, m) => acc + m.starsReward, 0);
      playTone('yearComplete', muted);
      setCelebratingMission(null);
      setCelebratedYear({
        year,
        totalStars,
        totalChallenges: yearList.length,
      });
    },
    [muted]
  );

  const handleCompleteComputingMission = useCallback(
    (mission: ComputingMission) => {
      setProgress((prev) => {
        // Recompensa da primeira conclusão concedida uma única vez por missão
        if (prev.completedComputingIds.includes(mission.id)) {
          setToastMessage(
            `Missão ${mission.code} refeita com sucesso! As estrelas da primeira conclusão permanecem salvas.`
          );
          return prev;
        }
        const nextCompleted = [...prev.completedComputingIds, mission.id];
        const yearList = getMissionsByYear(mission.year);
        const finishedWholeYear = yearList.every((m) => nextCompleted.includes(m.id));
        const totalYearStars = yearList.reduce((acc, m) => acc + m.starsReward, 0);

        if (finishedWholeYear) {
          playTone('yearComplete', muted);
          setCelebratingMission(null);
          setCelebratedYear({
            year: mission.year,
            totalStars: totalYearStars,
            totalChallenges: yearList.length,
          });
          setToastMessage(
            `Você concluiu os desafios do ${mission.year}º ano! Todas as ${totalYearStars} estrelas desbloqueadas!`
          );
        } else {
          playTone('badge', muted);
          setToastMessage(`Missão ${mission.code} concluída! +${mission.starsReward} estrelas.`);
        }
        return {
          ...prev,
          stars: prev.stars + mission.starsReward,
          starsByYear: {
            ...prev.starsByYear,
            [mission.year]: (prev.starsByYear[mission.year] ?? 0) + mission.starsReward,
          },
          completedComputingIds: nextCompleted,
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

  const handleTriggerStudioConfetti = useCallback((title: string, message: string) => {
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
  }, []);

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
        setToastMessage(`Missão concluída: ${creative.title}! +${creative.starsReward} estrelas!`);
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

  const pushRouteOnActiveTab = useCallback(
    (
      url: string,
      siteId: BrowserTab['siteId'],
      title: string,
      searchQuery?: string,
      blockedDetails?: BrowserTab['blockedDetails']
    ) => {
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== activeTab.id) return tab;
          const slicedHistory = tab.history.slice(0, tab.historyIndex + 1);
          const nextEntry = {
            url,
            siteId,
            title,
            query: searchQuery,
            blocked: blockedDetails,
          };
          return {
            ...tab,
            title,
            url,
            siteId,
            searchQuery,
            blockedDetails,
            history: [...slicedHistory, nextEntry],
            historyIndex: slicedHistory.length,
          };
        })
      );
      setOmniboxValue(url);
    },
    [activeTab.id]
  );

  const handleOpenComputingMission = useCallback(
    (missionId: string, redo = false) => {
      const mission = COMPUTING_MISSIONS.find((m) => m.id === missionId);
      if (!mission) return;

      // Filtro por ano escolar no modo aluno: impede abrir missão de outro ano e explica o motivo
      if (!teacherCatalogMode && selectedYear !== null && mission.year !== selectedYear) {
        playTone('block', muted);
        setRequestedMissionId(null);
        setRequestedRedo(false);
        setMissionsOpen(false);
        setCrossYearNotice(
          `A missão ${mission.code} (${mission.title}) pertence ao ${mission.year}º ano. Voltamos para os Desafios do ${selectedYear}º ano.`
        );
        pushRouteOnActiveTab(
          'https://computacao.escola/trilhas',
          'trilhas-computacao',
          `Desafios do ${selectedYear}º ano`
        );
        return;
      }

      playTone('click', muted);
      setCrossYearNotice(null);
      setMissionsOpen(false);
      setRequestedMissionId(mission.id);
      setRequestedRedo(redo);

      const trackTitle =
        !teacherCatalogMode && selectedYear !== null
          ? `Desafios do ${selectedYear}º ano`
          : 'Missões de Computação';

      if (activeTab.siteId !== 'trilhas-computacao') {
        pushRouteOnActiveTab('https://computacao.escola/trilhas', 'trilhas-computacao', trackTitle);
      }
    },
    [activeTab.siteId, muted, pushRouteOnActiveTab, selectedYear, teacherCatalogMode]
  );

  const navigateActiveTab = useCallback(
    (rawInput: string) => {
      const resolution = resolveNavigationInput(rawInput, strictness, allowedDomains);

      // Atalho direto para uma missão específica (por URL ou código BNCC)
      if (resolution.targetMissionId) {
        handleOpenComputingMission(resolution.targetMissionId, false);
        return;
      }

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

      const resolvedTitle =
        resolution.siteId === 'trilhas-computacao' && !teacherCatalogMode && selectedYear !== null
          ? `Desafios do ${selectedYear}º ano`
          : resolution.title;

      pushRouteOnActiveTab(
        resolution.url,
        resolution.siteId,
        resolvedTitle,
        resolution.searchQuery,
        resolution.blockedDetails
      );
      triggerPageLoad(resolution.siteId === 'bloqueado' ? 180 : 240);
    },
    [
      allowedDomains,
      completeStep,
      handleOpenComputingMission,
      muted,
      pushRouteOnActiveTab,
      selectedYear,
      strictness,
      teacherCatalogMode,
      triggerPageLoad,
    ]
  );

  const handleSelectSchoolYear = useCallback(
    (year: SchoolYear) => {
      playTone('click', muted);
      saveSchoolYear(year);
      setSelectedYear(year);
      setTeacherCatalogMode(false);
      setCrossYearNotice(null);
      setRequestedMissionId(null);
      setRequestedRedo(false);

      const trackTab = createComputingTrackTab(year);
      setTabs([trackTab]);
      setActiveTabId(trackTab.id);
      setOmniboxValue(trackTab.url);
    },
    [muted]
  );

  const handleChangeSchoolYear = useCallback(() => {
    playTone('click', muted);
    saveSchoolYear(null);
    setSelectedYear(null);
    setTeacherCatalogMode(false);
    setMissionsOpen(false);
    setCrossYearNotice(null);
    setRequestedMissionId(null);
    setRequestedRedo(false);
  }, [muted]);

  const handleToggleTeacherCatalogMode = useCallback(
    (next: boolean) => {
      setTeacherCatalogMode(next);
      setCrossYearNotice(null);
      if (next) {
        setToastMessage('Modo Professor ativo: catálogo completo, oficinas e laboratórios liberados.');
      } else {
        setToastMessage(
          selectedYear
            ? `Modo aluno restaurado: Desafios do ${selectedYear}º ano.`
            : 'Modo Professor desativado.'
        );
      }
    },
    [selectedYear]
  );

  const handleOpenSiteInTeacherMode = useCallback(
    (url: string, missionId?: string) => {
      setTeacherCatalogMode(true);
      setTeacherModalOpen(false);
      setCrossYearNotice(null);

      if (missionId) {
        setRequestedMissionId(missionId);
        setRequestedRedo(false);
        pushRouteOnActiveTab(
          'https://computacao.escola/trilhas',
          'trilhas-computacao',
          'Missões de Computação'
        );
        return;
      }

      const resolution = resolveNavigationInput(url, strictness, allowedDomains);
      pushRouteOnActiveTab(
        resolution.url,
        resolution.siteId,
        resolution.title,
        resolution.searchQuery,
        resolution.blockedDetails
      );
      triggerPageLoad(220);
    },
    [allowedDomains, pushRouteOnActiveTab, strictness, triggerPageLoad]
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
    triggerPageLoad(180);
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
    triggerPageLoad(180);
  };

  const handleNewTab = () => {
    if (tabs.length >= 4) {
      setToastMessage('Limite de 4 guias abertas para manter a tela organizada.');
      return;
    }
    playTone('click', muted);
    const newTab = teacherCatalogMode
      ? createInitialTab()
      : createComputingTrackTab(selectedYear);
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

  const handleResetProgress = () => {
    clearAllMissionDrafts();
    try {
      window.localStorage.removeItem(SVG_NOTEBOOK_STORAGE_KEY);
    } catch {
      // Ignora
    }
    const empty = createEmptyProgress();
    setProgress(empty);
    setBlockLogs([]);
    setRequestedMissionId(null);
    setRequestedRedo(false);
    setCrossYearNotice(null);
    const freshTab = createComputingTrackTab(selectedYear);
    setTabs([freshTab]);
    setActiveTabId(freshTab.id);
    setTeacherModalOpen(false);
    setToastMessage('Sessão escolar e rascunhos reiniciados com segurança.');
  };

  // Tela inicial de entrada do aluno: “Escolha seu ano escolar”
  if (selectedYear === null && !teacherCatalogMode) {
    return (
      <>
        <YearSelectorGate
          completedComputingIds={progress.completedComputingIds}
          starsByYear={progress.starsByYear}
          muted={muted}
          darkMode={darkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onSelectYear={handleSelectSchoolYear}
          onOpenTeacherMode={() => setTeacherModalOpen(true)}
        />
        <TeacherSafetyModal
          isOpen={teacherModalOpen}
          onClose={() => setTeacherModalOpen(false)}
          strictness={strictness}
          onChangeStrictness={setStrictness}
          allowedDomains={allowedDomains}
          onToggleDomain={handleToggleDomain}
          blockLogs={blockLogs}
          completedComputingIds={progress.completedComputingIds}
          inProgressComputingIds={inProgressComputingIds}
          teacherCatalogMode={teacherCatalogMode}
          onToggleTeacherCatalogMode={handleToggleTeacherCatalogMode}
          onOpenSiteInTeacherMode={handleOpenSiteInTeacherMode}
          onResetProgress={handleResetProgress}
        />
      </>
    );
  }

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

  const totalCatalogMissions =
    MISSIONS_DATA.length + COMPUTING_MISSIONS.length + CREATIVE_MISSIONS.length;
  const totalCatalogCompleted =
    progress.completedMissionIds.length +
    progress.completedComputingIds.length +
    progress.completedCreativeIds.length;

  const displayedStars = teacherCatalogMode ? progress.stars : currentYearStars;
  const displayedCompleted = teacherCatalogMode ? totalCatalogCompleted : completedInCurrentYear;
  const displayedTotal = teacherCatalogMode ? totalCatalogMissions : currentYearMissions.length;

  const studentBookmarks = [
    {
      label: `Desafios do ${effectiveYear}º ano`,
      url: 'https://computacao.escola/trilhas',
      icon: Cpu,
    },
    {
      label: 'Início do ano',
      url: 'chrome://nova-guia',
      icon: Home,
    },
  ];

  const activeBookmarks = teacherCatalogMode ? TEACHER_BOOKMARKS : studentBookmarks;

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-200 text-slate-900 overflow-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-blue-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Ir para o conteúdo
      </a>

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

          <div
            role="tablist"
            aria-label="Guias abertas"
            className="flex items-end gap-1.5 min-w-0"
          >
            {tabs.map((tab, idx) => {
              const isActive = tab.id === activeTab.id;
              return (
                <div
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => {
                    playTone('click', muted);
                    setActiveTabId(tab.id);
                  }}
                  onKeyDown={(e) => {
                    handleTablistKeyDown(e, idx, tabs.length, (nextIdx) => {
                      playTone('click', muted);
                      setActiveTabId(tabs[nextIdx].id);
                    });
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveTabId(tab.id);
                    }
                  }}
                  className={`group flex items-center justify-between gap-2 min-w-[124px] max-w-[210px] min-h-[44px] px-3 py-1.5 rounded-t-xl text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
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
                      className="w-7 h-7 rounded-md inline-flex items-center justify-center text-slate-600 hover:bg-slate-200 hover:text-slate-900 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNewTab}
            aria-label="Abrir nova guia segura"
            className="min-h-[44px] min-w-[44px] mb-0.5 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-300/70 transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Controles Pedagógicos */}
        <div className="flex items-center gap-1.5 pb-1.5 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={handleToggleDarkMode}
            aria-pressed={darkMode}
            aria-label={
              darkMode
                ? 'Tema escuro ativado. Toque para mudar para o tema claro'
                : 'Tema claro ativado. Toque para mudar para o tema escuro'
            }
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              darkMode
                ? 'bg-slate-800 border-amber-400/50 text-amber-200 hover:bg-slate-700'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-700 shrink-0" />
            )}
            <span className="hidden xl:inline">{darkMode ? 'Tema Claro' : 'Tema Escuro'}</span>
          </button>

          {/* Seletor de Estilos de Som Interativo */}
          <div ref={soundMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                playTone('pop', muted);
                setSoundMenuOpen((open) => !open);
              }}
              aria-expanded={soundMenuOpen}
              aria-haspopup="menu"
              aria-label={`Escolher estilo de efeitos sonoros. Atual: ${
                SOUND_PACKS.find((p) => p.id === soundPack)?.label || 'Clássico Escolar'
              }`}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-lg border border-indigo-200 bg-white text-indigo-900 hover:bg-indigo-50 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Music className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="hidden xl:inline">
                {SOUND_PACKS.find((p) => p.id === soundPack)?.shortLabel || 'Clássico'}
              </span>
            </button>

            {soundMenuOpen && (
              <div
                role="menu"
                aria-label="Opções de sons interativos"
                className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-200 bg-white shadow-2xl p-3 space-y-2.5 select-none"
              >
                <div className="flex items-center justify-between px-1">
                  <p className="font-display text-sm font-bold text-slate-900">
                    Sons Interativos
                  </p>
                  <button
                    type="button"
                    onClick={() => setSoundMenuOpen(false)}
                    aria-label="Fechar menu de sons"
                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {SOUND_PACKS.map((pack) => {
                    const selected = pack.id === soundPack;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => handleSelectSoundPack(pack.id)}
                        className={`w-full min-h-[44px] text-left rounded-xl border px-3 py-2 transition-colors ${
                          selected
                            ? 'border-blue-500 bg-blue-50 text-blue-950'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">{pack.label}</span>
                          {selected && (
                            <span className="text-[11px] font-bold text-blue-700">Ativo ✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          {pack.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-slate-200 pt-2 space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-600 px-1">
                    Testar efeitos de áudio:
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => playTone('success', false, soundPack)}
                      className="min-h-[40px] rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-[11px] font-bold hover:bg-emerald-100"
                    >
                      Acerto
                    </button>
                    <button
                      type="button"
                      onClick={() => playTone('magic', false, soundPack)}
                      className="min-h-[40px] rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-900 text-[11px] font-bold hover:bg-indigo-100 inline-flex items-center justify-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Oficina</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => playTone('yearComplete', false, soundPack)}
                      className="min-h-[40px] rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-[11px] font-bold hover:bg-amber-100"
                    >
                      Fanfarra
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={!muted}
            aria-label={
              muted
                ? 'Som no mudo. Toque para ativar sons educativos'
                : 'Som ativado. Toque para silenciar'
            }
            className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              muted
                ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-white'
                : 'bg-white border-emerald-300 text-emerald-900 hover:bg-emerald-50'
            }`}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
            <span className="hidden xl:inline">{muted ? 'Mudo' : 'Som Ativado'}</span>
          </button>

          <button
            type="button"
            data-tour="missions-trigger"
            onClick={() => setMissionsOpen((v) => !v)}
            aria-label={
              teacherCatalogMode
                ? `Abrir Diário completo: ${displayedStars} estrelas e ${displayedCompleted} de ${displayedTotal} missões concluídas`
                : `Abrir Diário do ${effectiveYear}º ano: ${displayedStars} estrelas e ${displayedCompleted} de ${displayedTotal} desafios concluídos`
            }
            className="hidden sm:inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-100 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
              <span className="font-mono tabular-nums">{displayedStars}</span>
              <span>estrelas</span>
            </span>
            <span aria-hidden="true" className="text-amber-700">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span className="font-mono tabular-nums">
                {displayedCompleted} de {displayedTotal}
              </span>
              <span className="hidden xl:inline">
                {teacherCatalogMode ? 'missões concluídas' : 'desafios concluídos'}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTeacherModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Shield className="w-3.5 h-3.5 text-sky-300" />
            <span className="hidden md:inline">Modo Professor</span>
            <span className="md:hidden">Professor</span>
          </button>
        </div>
      </header>

      {/* Banner discreto quando o Modo Professor está ativo */}
      {teacherCatalogMode && (
        <div className="bg-slate-900 text-white px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="font-semibold">
              Modo Professor ativo — catálogo completo (1º ao 5º ano), oficinas e laboratórios
              liberados.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setTeacherCatalogMode(false);
              if (selectedYear === null) {
                setRequestedMissionId(null);
              } else {
                const trackTab = createComputingTrackTab(selectedYear);
                setTabs([trackTab]);
                setActiveTabId(trackTab.id);
              }
            }}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold"
          >
            {selectedYear ? `Voltar para Desafios do ${selectedYear}º ano` : 'Sair do Modo Professor'}
          </button>
        </div>
      )}

      {/* 2. Barra de Navegação e Omnibox */}
      <div className="bg-white border-b border-slate-200 px-2.5 sm:px-4 py-2 flex items-center gap-2 shrink-0">
        <div data-tour="nav-buttons" className="hidden sm:flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleGoBack}
            disabled={!canGoBack}
            aria-label="Voltar página"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleGoForward}
            disabled={!canGoForward}
            aria-label="Avançar página"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigateActiveTab(activeTab.url)}
            aria-label="Recarregar página"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RotateCw className={`w-4 h-4 ${isPageLoading ? 'animate-spin text-blue-700' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() =>
              navigateActiveTab(
                teacherCatalogMode ? 'chrome://nova-guia' : 'https://computacao.escola/trilhas'
              )
            }
            aria-label={
              teacherCatalogMode
                ? 'Página inicial segura'
                : `Ir para Desafios do ${effectiveYear}º ano`
            }
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>

        <form
          data-tour="omnibox"
          onSubmit={handleOmniboxSubmit}
          className="flex-1 min-w-0 flex items-center gap-2"
        >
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
              placeholder={
                teacherCatalogMode
                  ? 'Digite um tema (ex: sistema solar, grafos, estudo svg) ou endereço seguro...'
                  : `Buscar nos desafios do ${effectiveYear}º ano...`
              }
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

      {/* 3. Barra de Favoritos (filtrada no modo aluno, completa no Modo Professor) */}
      <nav
        data-tour="bookmarks"
        aria-label="Favoritos da escola"
        className="bg-white border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 overflow-x-auto shrink-0"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {activeBookmarks.map((bm) => {
            const Icon = bm.icon;
            const active = activeTab.url === bm.url;
            return (
              <button
                key={bm.url}
                type="button"
                onClick={() => navigateActiveTab(bm.url)}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-50 text-blue-800 font-semibold border border-blue-200'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {bm.label}
              </button>
            );
          })}
        </div>

        {!teacherCatalogMode && (
          <button
            type="button"
            onClick={handleChangeSchoolYear}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-4 h-4 text-blue-700 shrink-0" />
            Trocar ano escolar
          </button>
        )}
      </nav>

      {/* 4. Área Principal do Navegador */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <main
          id="main-content"
          tabIndex={-1}
          className={
            isImmersiveExperience
              ? 'flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-50 pb-14 sm:pb-0 focus:outline-none'
              : 'flex-1 overflow-y-auto bg-slate-50 pb-16 sm:pb-6 focus:outline-none'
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
              selectedYear={effectiveYear}
              teacherCatalogMode={teacherCatalogMode}
              requestedMissionId={requestedMissionId}
              requestedRedo={requestedRedo}
              onClearRequestedMission={() => {
                setRequestedMissionId(null);
                setRequestedRedo(false);
              }}
              crossYearNotice={crossYearNotice}
              onDismissCrossYearNotice={() => setCrossYearNotice(null)}
              onChangeSchoolYear={handleChangeSchoolYear}
              onOpenComputingMission={handleOpenComputingMission}
              starsByYear={progress.starsByYear}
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
              onCelebrateYearComplete={triggerYearCompleteCelebration}
              onCompleteCreativeMission={handleCompleteCreativeMission}
              onTriggerConfetti={handleTriggerStudioConfetti}
            />
          )}
        </main>
      </div>

      {/* 5. Barra Mobile na Zona do Polegar */}
      <div
        data-tour="mobile-nav"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white border-t border-slate-200 grid grid-cols-4 items-center px-2"
      >
        <button
          type="button"
          onClick={() => navigateActiveTab('https://computacao.escola/trilhas')}
          className="min-h-[44px] flex flex-col items-center justify-center text-slate-700 hover:text-blue-700"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">{effectiveYear}º ano</span>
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
          onClick={() => setMissionsOpen(true)}
          aria-label={`Diário: ${displayedCompleted} de ${displayedTotal} concluídos e ${displayedStars} estrelas`}
          className="min-h-[44px] flex flex-col items-center justify-center text-amber-800"
        >
          <Award className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5 tabular-nums">
            {displayedCompleted}/{displayedTotal} · {displayedStars}★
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

      {/* Diário de Missões (Drawer filtrado por ano no modo aluno / completo no Modo Professor) */}
      <MissionPanel
        isOpen={missionsOpen}
        onClose={() => setMissionsOpen(false)}
        missions={MISSIONS_DATA}
        completedStepIds={progress.completedStepIds}
        completedMissionIds={progress.completedMissionIds}
        completedComputingIds={progress.completedComputingIds}
        inProgressComputingIds={inProgressComputingIds}
        completedCreativeIds={progress.completedCreativeIds}
        stars={progress.stars}
        starsByYear={progress.starsByYear}
        selectedYear={selectedYear}
        teacherCatalogMode={teacherCatalogMode}
        onNavigateToUrl={(url) => {
          setMissionsOpen(false);
          navigateActiveTab(url);
        }}
        onOpenComputingMission={handleOpenComputingMission}
        onChangeSchoolYear={handleChangeSchoolYear}
      />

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

      {/* Celebração com confete e fanfarra ao concluir missão ou todas as estrelas do ano */}
      <MissionCelebration
        mission={celebratingMission}
        celebratedYear={celebratedYear}
        avatarId={progress.avatarId}
        allMissionsCompleted={progress.completedMissionIds.length >= MISSIONS_DATA.length}
        muted={muted}
        onReplayFestiveSound={() => playTone('yearComplete', muted)}
        onDismiss={() => {
          setCelebratingMission(null);
          setCelebratedYear(null);
        }}
      />

      {/* Modal do Professor / Responsável (Catálogo Completo, Oficinas, BNCC & Filtros) */}
      <TeacherSafetyModal
        isOpen={teacherModalOpen}
        onClose={() => setTeacherModalOpen(false)}
        strictness={strictness}
        onChangeStrictness={setStrictness}
        allowedDomains={allowedDomains}
        onToggleDomain={handleToggleDomain}
        blockLogs={blockLogs}
        completedComputingIds={progress.completedComputingIds}
        inProgressComputingIds={inProgressComputingIds}
        teacherCatalogMode={teacherCatalogMode}
        onToggleTeacherCatalogMode={handleToggleTeacherCatalogMode}
        onOpenSiteInTeacherMode={handleOpenSiteInTeacherMode}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
