import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Lightbulb,
  Monitor,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Smartphone,
  Sparkles,
  Star,
  Volume2,
  Wand2,
} from 'lucide-react';
import { normalizeText } from '../../data/safeFilter';
import { handleTablistKeyDown } from '../../utils/keyboardNav';
import { playTone } from '../../utils/soundEffects';
import { speakPtBr } from '../../utils/speechPtBr';
import {
  ACTION_META,
  CHARACTER_META,
  parseCinePrompt,
  SCENARIO_META,
} from './cinePromptParser';
import {
  ProceduralCinemaCanvas,
  VideoAspectRatio,
} from './ProceduralCinemaCanvas';

interface CineKidsStudioProps {
  muted: boolean;
  completedCreativeIds: string[];
  onCompleteCreativeMission: (missionId: string) => void;
}

type CineMode = 'blocos' | 'escritor';

const BLOCK_WHO = [
  { id: 'astronauta-foguete', label: 'Um astronauta e um foguete', emoji: '👩‍🚀🚀' },
  { id: 'astronauta', label: 'Um astronauta', emoji: '👩‍🚀' },
  { id: 'foguete', label: 'Um foguete', emoji: '🚀' },
  { id: 'borboleta', label: 'Uma borboleta', emoji: '🦋' },
  { id: 'robo', label: 'Um robô amigável', emoji: '🤖' },
  { id: 'peixe', label: 'Um peixe colorido', emoji: '🐠' },
  { id: 'carro', label: 'Um carro elétrico', emoji: '🚗' },
];

const BLOCK_ACTION = [
  { id: 'voar', label: 'voando e flutuando', emoji: '✨' },
  { id: 'pular', label: 'pulando de alegria', emoji: '🦘' },
  { id: 'girar', label: 'girando no ar', emoji: '🌀' },
  { id: 'nadar', label: 'nadando rapidinho', emoji: '🌊' },
  { id: 'luzes', label: 'acendendo luzes brilhantes', emoji: '💡' },
];

const BLOCK_WHERE = [
  { id: 'espaco', label: 'no espaço sideral', emoji: '🌌' },
  { id: 'floresta', label: 'na floresta colorida', emoji: '🌳' },
  { id: 'mar', label: 'no fundo do mar', emoji: '🐠' },
  { id: 'cidade', label: 'na cidade iluminada', emoji: '🏙️' },
  { id: 'laboratorio', label: 'no laboratório da escola', emoji: '🧪' },
];

const WRITER_EXAMPLES = [
  'Um astronauta voando entre planetas brilhantes no espaço sideral',
  'Um peixe colorido nadando entre corais no fundo do mar',
  'Um robô amigável acendendo luzes no laboratório da escola',
  'Uma borboleta girando sobre flores na floresta',
  'Um carro elétrico acendendo luzes na cidade iluminada',
];

const BLOCKED_WORDS = [
  'violencia',
  'sangue',
  'arma',
  'armas',
  'tiro',
  'guerra',
  'morte',
  'matar',
  'terror',
  'assustador',
  'zumbi',
  'pesadelo',
  'monstro',
  'droga',
  'drogas',
  'bebida',
  'cigarro',
  'aposta',
  'cassino',
  'adulto',
  '18+',
  'palavrao',
  'horror',
  'scary',
];

const SUPPORTED_CHARACTERS_LIST = Object.values(CHARACTER_META).map((m) => m.label);
const SUPPORTED_ACTIONS_LIST = Object.values(ACTION_META).map((m) => m.label);
const SUPPORTED_SCENARIOS_LIST = Object.values(SCENARIO_META).map((m) => m.label);

const SPACE_KEYWORDS = [
  'espaco',
  'astronauta',
  'foguete',
  'planeta',
  'planetas',
  'galaxia',
  'estrela',
  'lua',
  'orbita',
  'universo',
];

const DETECTIVE_QUESTIONS = [
  {
    id: 'q-aviso-codigo-ia',
    question:
      'Por que o player mostra o selo "Simulação Criada por Código & IA • Chrome Kids"?',
    options: [
      'Para todas as pessoas saberem que a cena foi criada por computador e não é uma filmagem real.',
      'Porque animações digitais só funcionam durante a noite.',
      'Não precisa avisar ninguém quando uma cena é feita por computador.',
    ],
    correctIndex: 0,
    explanation:
      'Muito bem, Detetive Digital! Mostrar o selo educativo ajuda as pessoas a reconhecerem criações digitais e não confundirem simulações com fatos reais.',
  },
  {
    id: 'q-real-imaginacao',
    question:
      'Ao assistir a uma animação gerada a partir de um comando de texto, qual é a melhor atitude de um Detetive Digital?',
    options: [
      'Acreditar imediatamente em tudo sem observar os detalhes.',
      'Observar o que existe na realidade e o que foi criado por programação ou imaginação.',
      'Compartilhar sem ler o selo educativo.',
    ],
    correctIndex: 1,
    explanation:
      'Excelente! Pensar criticamente ajuda a separar ciência e realidade da imaginação criativa nas animações.',
  },
];

const COMPARISON_PRESETS = [
  { id: 'mar', label: '🐠 Peixe no Mar', whoIdx: 5, actionIdx: 3, whereIdx: 2 },
  { id: 'floresta', label: '🦋 Borboleta na Floresta', whoIdx: 3, actionIdx: 2, whereIdx: 1 },
  { id: 'lab', label: '🤖 Robô no Laboratório', whoIdx: 4, actionIdx: 4, whereIdx: 4 },
  { id: 'cidade', label: '🚗 Carro na Cidade', whoIdx: 6, actionIdx: 4, whereIdx: 3 },
  { id: 'espaco', label: '👩‍🚀🚀 Astronauta + Foguete', whoIdx: 0, actionIdx: 0, whereIdx: 0 },
];

const VOCABULARY_TIP_GROUPS = [
  {
    id: 'personagens',
    title: '1. Personagens e Adjetivos',
    tone: 'border-sky-200 bg-sky-50/70 text-sky-950',
    chipClass:
      'border-sky-200 bg-white text-sky-900 hover:bg-sky-600 hover:text-white hover:border-sky-600',
    words: [
      'astronauta curioso',
      'foguete veloz',
      'robô amigável',
      'borboleta colorida',
      'peixe tropical',
      'carro elétrico',
    ],
  },
  {
    id: 'acoes',
    title: '2. Ações e Movimentos',
    tone: 'border-amber-200 bg-amber-50/70 text-amber-950',
    chipClass:
      'border-amber-200 bg-white text-amber-950 hover:bg-amber-500 hover:text-slate-950 hover:border-amber-600',
    words: [
      'voando alto',
      'flutuando devagar',
      'pulando de alegria',
      'girando no ar',
      'nadando entre bolhas',
      'acendendo luzes brilhantes',
    ],
  },
  {
    id: 'cenarios',
    title: '3. Cenários e Lugares',
    tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
    chipClass:
      'border-emerald-200 bg-white text-emerald-900 hover:bg-emerald-600 hover:text-white hover:border-emerald-600',
    words: [
      'no espaço sideral',
      'na floresta colorida',
      'no fundo do mar',
      'na cidade iluminada',
      'no laboratório da escola',
    ],
  },
  {
    id: 'detalhes',
    title: '4. Detalhes e Estilo Visual',
    tone: 'border-violet-200 bg-violet-50/70 text-violet-950',
    chipClass:
      'border-violet-200 bg-white text-violet-900 hover:bg-violet-600 hover:text-white hover:border-violet-600',
    words: [
      'entre planetas brilhantes',
      'com estrelas cintilantes',
      'estilo aquarela',
      'com luzes neon',
      'estilo desenho animado',
    ],
  },
];

const PROMPT_WRITING_TIPS = [
  'Dica de ouro: junte 1 Personagem + 1 Ação + 1 Cenário + 1 Detalhe Visual para conquistar as 3 estrelas!',
  'Teste combinar dois personagens na mesma frase, como "um astronauta curioso e um foguete veloz".',
  'Palavras de estilo como "estilo aquarela" ou "com luzes neon" mudam o clima visual da sua animação!',
];

export const CineKidsStudio: React.FC<CineKidsStudioProps> = ({
  muted,
  completedCreativeIds,
  onCompleteCreativeMission,
}) => {
  const [mode, setMode] = useState<CineMode>('blocos');
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('16:9');

  // Modo Blocos Mágicos (1º ao 3º ano) — cena ativa: Robô no Laboratório para nova comparação 60fps
  const [whoIdx, setWhoIdx] = useState(4);
  const [actionIdx, setActionIdx] = useState(4);
  const [whereIdx, setWhereIdx] = useState(4);

  // Modo Diretor Escritor (4º e 5º ano)
  const [writerPrompt, setWriterPrompt] = useState(WRITER_EXAMPLES[2]);

  // Estado da cena procedural renderizada (100% local e instantânea)
  const initialPrompt = `${BLOCK_WHO[4].label} ${BLOCK_ACTION[4].label} ${BLOCK_WHERE[4].label}.`;
  const [renderedScene, setRenderedScene] = useState(() => parseCinePrompt(initialPrompt));
  const [playVersion, setPlayVersion] = useState(1);
  const [safetyAlert, setSafetyAlert] = useState<string | null>(null);
  const [unsupportedFeedback, setUnsupportedFeedback] = useState<{
    prompt: string;
    missingParts: ('personagem' | 'ação' | 'cenário')[];
  } | null>(null);

  // Desafio Detetive Digital abaixo do player
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Painel de Dicas Rápidas e Vocabulário
  const [tipsPanelOpen, setTipsPanelOpen] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const [lastInsertedWord, setLastInsertedWord] = useState<string | null>(null);

  const assembledBlockPrompt = `${BLOCK_WHO[whoIdx].label} ${BLOCK_ACTION[actionIdx].label} ${BLOCK_WHERE[whereIdx].label}.`;
  const activePrompt = mode === 'blocos' ? assembledBlockPrompt : writerPrompt.trim();

  const applyMagicBlocks = (nextWho: number, nextAction: number, nextWhere: number) => {
    playTone('click', muted);
    setMode('blocos');
    setWhoIdx(nextWho);
    setActionIdx(nextAction);
    setWhereIdx(nextWhere);
    setSafetyAlert(null);
    setUnsupportedFeedback(null);
    const nextSentence = `${BLOCK_WHO[nextWho].label} ${BLOCK_ACTION[nextAction].label} ${BLOCK_WHERE[nextWhere].label}.`;
    setRenderedScene(parseCinePrompt(nextSentence));
    setPlayVersion((v) => v + 1);
  };

  const handleShuffleScene = () => {
    const nextWho = (whoIdx + 1 + Math.floor(Math.random() * (BLOCK_WHO.length - 1))) % BLOCK_WHO.length;
    const nextAction = Math.floor(Math.random() * BLOCK_ACTION.length);
    const nextWhere = (whereIdx + 1 + Math.floor(Math.random() * (BLOCK_WHERE.length - 1))) % BLOCK_WHERE.length;
    applyMagicBlocks(nextWho, nextAction, nextWhere);
  };

  const handleInsertVocabularyWord = (phrase: string) => {
    playTone('click', muted);
    setSafetyAlert(null);
    setUnsupportedFeedback(null);
    setMode('escritor');
    setWriterPrompt((prev) => {
      const base = prev.trim();
      if (!base) return phrase.charAt(0).toUpperCase() + phrase.slice(1);
      if (normalizeText(base).includes(normalizeText(phrase))) {
        return base;
      }
      const cleanBase = base.replace(/[.!?]+$/, '');
      return `${cleanBase} ${phrase}`.slice(0, 300);
    });
    setLastInsertedWord(phrase);
  };

  // Prévia em tempo real do que o motor local realmente reconheceu no comando atual
  const previewParsed = useMemo(() => parseCinePrompt(activePrompt), [activePrompt]);

  // Semáforo de Qualidade do Prompt calculado ESTRITAMENTE pelas partes reconhecidas
  const promptQuality = useMemo(() => {
    const norm = normalizeText(activePrompt);
    const words = norm ? norm.split(/\s+/).filter(Boolean) : [];
    const hasSubject = mode === 'blocos' ? true : previewParsed.recognized.character;
    const hasAction = mode === 'blocos' ? true : previewParsed.recognized.action;
    const hasSetting = mode === 'blocos' ? true : previewParsed.recognized.scenario;

    const starsCount = [hasSubject, hasAction, hasSetting].filter(Boolean).length;
    const isSpaceTheme = SPACE_KEYWORDS.some((kw) => norm.includes(kw));

    return {
      wordCount: words.length,
      hasSubject,
      hasAction,
      hasSetting,
      starsCount,
      isSpaceTheme,
    };
  }, [activePrompt, mode, previewParsed]);

  const checkSafety = (text: string): boolean => {
    const norm = normalizeText(text);
    return !BLOCKED_WORDS.some((word) => norm.includes(word));
  };

  const handleRenderAnimation = () => {
    setSafetyAlert(null);
    setUnsupportedFeedback(null);

    if (!activePrompt || activePrompt.length < 5) {
      playTone('block', muted);
      setSafetyAlert('Escolha os 3 blocos ou escreva uma frase com personagem, ação e cenário!');
      return;
    }

    if (!checkSafety(activePrompt)) {
      playTone('block', muted);
      const msg =
        'Ops! O Escudo Chrome Kids encontrou uma palavra que não combina com o ambiente escolar. Troque por uma cena alegre, curiosa e educativa!';
      setSafetyAlert(msg);
      speakPtBr(msg);
      return;
    }

    const parsed = parseCinePrompt(activePrompt);

    // No Modo Diretor Escritor, se alguma parte não estiver no catálogo local, avisar antes de animar
    if (mode === 'escritor') {
      const missingParts: ('personagem' | 'ação' | 'cenário')[] = [];
      if (!parsed.recognized.character) missingParts.push('personagem');
      if (!parsed.recognized.action) missingParts.push('ação');
      if (!parsed.recognized.scenario) missingParts.push('cenário');

      if (missingParts.length > 0) {
        playTone('block', muted);
        setUnsupportedFeedback({ prompt: activePrompt, missingParts });
        speakPtBr(
          `Ainda não temos ${missingParts.join(', ')} desse pedido no catálogo local. Escolha opções compatíveis abaixo para animar sua cena.`
        );
        return;
      }
    }

    setRenderedScene(parsed);
    setPlayVersion((v) => v + 1);
    playTone('victory', muted);
    speakPtBr(`Ação! Animando agora: ${activePrompt}`);

    // Missão de Escrita Espacial (3 partes reconhecidas sobre o espaço no comando)
    if (
      promptQuality.isSpaceTheme &&
      promptQuality.starsCount === 3 &&
      !completedCreativeIds.includes('creative-cine-espaco')
    ) {
      onCompleteCreativeMission('creative-cine-espaco');
    }
  };

  const activeQuestion = DETECTIVE_QUESTIONS[questionIdx];

  const handleConfirmDetectiveQuiz = () => {
    if (selectedChoice === null) return;
    if (selectedChoice === activeQuestion.correctIndex) {
      setQuizResult('correct');
      speakPtBr(activeQuestion.explanation);
      if (!completedCreativeIds.includes('creative-cine-detetive')) {
        onCompleteCreativeMission('creative-cine-detetive');
      } else {
        playTone('victory', muted);
      }
    } else {
      playTone('block', muted);
      setQuizResult('wrong');
      speakPtBr(
        'Quase lá! Pense em como ajudar as pessoas a saber que a animação foi criada por computador.'
      );
    }
  };

  const spaceMissionDone = completedCreativeIds.includes('creative-cine-espaco');
  const detectiveMissionDone = completedCreativeIds.includes('creative-cine-detetive');

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 space-y-5">
      {/* Cabeçalho + Badge 100% Gratuito & Offline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
            <Clapperboard className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-700">
              Cine Kids IA · Motor Procedural Local 60fps (100% Gratuito e Offline)
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Simulador de Animação por Comando &amp; Detetive Digital
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-950 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-700" />
            <span>Criações ilimitadas · Sem chave de API</span>
          </div>

          <button
            type="button"
            onClick={() =>
              speakPtBr(
                'Bem-vindo ao Cine Kids! Escolha um personagem, uma ação e um cenário para ver a animação de 10 segundos ganhar vida na hora.'
              )
            }
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 text-xs font-bold hover:bg-blue-100"
          >
            <Volume2 className="w-4 h-4" />
            <span>Ouvir instrução</span>
          </button>
        </div>
      </div>

      {/* Resumo das 2 Missões do Cine Kids IA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
            spaceMissionDone
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-slate-200 bg-white text-slate-800'
          }`}
        >
          <span>
            <strong>Missão Escrita:</strong> Crie uma animação sobre o espaço usando pelo menos 3 detalhes no comando.
          </span>
          <span className="font-bold shrink-0">{spaceMissionDone ? '✓ Concluída' : 'Em aberto'}</span>
        </div>
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
            detectiveMissionDone
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-slate-200 bg-white text-slate-800'
          }`}
        >
          <span>
            <strong>Missão Cultura Digital:</strong> Assista à animação e complete o desafio do Detetive Digital abaixo do player.
          </span>
          <span className="font-bold shrink-0">{detectiveMissionDone ? '✓ Concluída' : 'Em aberto'}</span>
        </div>
      </div>

      {/* A) SELETOR DE NÍVEL ESCOLAR + CONSTRUTOR DE COMANDO */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div role="tablist" aria-label="Escolher nível escolar do Cine Kids" className="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'blocos'}
              tabIndex={mode === 'blocos' ? 0 : -1}
              onKeyDown={(e) =>
                handleTablistKeyDown(e, 0, 2, (nextIdx) => {
                  setMode(nextIdx === 0 ? 'blocos' : 'escritor');
                  setSafetyAlert(null);
                  setUnsupportedFeedback(null);
                })
              }
              onClick={() => {
                playTone('click', muted);
                setMode('blocos');
                setSafetyAlert(null);
                setUnsupportedFeedback(null);
              }}
              className={`min-h-[46px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                mode === 'blocos'
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
              }`}
            >
              🧩 Modo Blocos Mágicos (1º ao 3º ano)
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'escritor'}
              tabIndex={mode === 'escritor' ? 0 : -1}
              onKeyDown={(e) =>
                handleTablistKeyDown(e, 1, 2, (nextIdx) => {
                  setMode(nextIdx === 0 ? 'blocos' : 'escritor');
                  setSafetyAlert(null);
                  setUnsupportedFeedback(null);
                })
              }
              onClick={() => {
                playTone('click', muted);
                setMode('escritor');
                setSafetyAlert(null);
                setUnsupportedFeedback(null);
              }}
              className={`min-h-[46px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                mode === 'escritor'
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
              }`}
            >
              ✍️ Modo Diretor Escritor (4º e 5º ano)
            </button>
          </div>

          {/* Formato da tela 16:9 ou 9:16 */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-600 font-semibold mr-1">Tela:</span>
            <button
              type="button"
              aria-pressed={aspectRatio === '16:9'}
              onClick={() => {
                playTone('click', muted);
                setAspectRatio('16:9');
              }}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-semibold ${
                aspectRatio === '16:9'
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>16:9 Paisagem</span>
            </button>
            <button
              type="button"
              aria-pressed={aspectRatio === '9:16'}
              onClick={() => {
                playTone('click', muted);
                setAspectRatio('9:16');
              }}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-semibold ${
                aspectRatio === '9:16'
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>9:16 Retrato</span>
            </button>
          </div>
        </div>

        {/* MODO BLOCOS MÁGICOS (1º AO 3º ANO) */}
        {mode === 'blocos' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Coluna 1: Personagem */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-3 space-y-2">
                <h2 className="font-display text-sm font-bold text-sky-950">1. PERSONAGEM</h2>
                <div className="space-y-1.5">
                  {BLOCK_WHO.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => applyMagicBlocks(idx, actionIdx, whereIdx)}
                      className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold transition-colors ${
                        whoIdx === idx
                          ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                          : 'border-sky-200 bg-white text-slate-900 hover:bg-sky-50'
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Coluna 2: Ação */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3 space-y-2">
                <h2 className="font-display text-sm font-bold text-amber-950">2. AÇÃO</h2>
                <div className="space-y-1.5">
                  {BLOCK_ACTION.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => applyMagicBlocks(whoIdx, idx, whereIdx)}
                      className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold transition-colors ${
                        actionIdx === idx
                          ? 'border-amber-600 bg-amber-500 text-slate-950 shadow-xs'
                          : 'border-amber-200 bg-white text-slate-900 hover:bg-amber-50'
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Coluna 3: Cenário */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2">
                <h2 className="font-display text-sm font-bold text-emerald-950">3. CENÁRIO</h2>
                <div className="space-y-1.5">
                  {BLOCK_WHERE.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => applyMagicBlocks(whoIdx, actionIdx, idx)}
                      className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold transition-colors ${
                        whereIdx === idx
                          ? 'border-emerald-700 bg-emerald-600 text-white shadow-xs'
                          : 'border-emerald-200 bg-white text-slate-900 hover:bg-emerald-50'
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">{item.emoji}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Frase montada automaticamente + botão ouvir */}
            <div className="rounded-xl border-2 border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-blue-800">
                  SEU COMANDO MONTADO:
                </p>
                <p className="mt-1 font-display text-base sm:text-lg font-bold text-slate-900">
                  “{assembledBlockPrompt}”
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakPtBr(assembledBlockPrompt)}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-blue-300 text-blue-900 text-xs font-bold hover:bg-blue-100"
              >
                <Volume2 className="w-4 h-4" />
                <span>Ouvir frase</span>
              </button>
            </div>
          </div>
        ) : (
          /* MODO DIRETOR ESCRITOR (4º E 5º ANO) */
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="cine-writer-prompt" className="font-display text-sm font-bold text-slate-900">
                Digite as palavras-chave da sua animação (personagem, ação e cenário):
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {promptQuality.wordCount} {promptQuality.wordCount === 1 ? 'palavra' : 'palavras'}
              </span>
            </div>

            <textarea
              id="cine-writer-prompt"
              rows={3}
              maxLength={300}
              value={writerPrompt}
              onChange={(e) => {
                setWriterPrompt(e.target.value);
                setSafetyAlert(null);
                setUnsupportedFeedback(null);
              }}
              placeholder="Exemplo: Um foguete girando entre estrelas no espaço sideral, ou um peixe nadando no fundo do mar."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:bg-white focus:border-blue-600"
            />

            {/* Sugestões rápidas clicáveis */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-600 mr-1">Ideias rápidas:</span>
              {WRITER_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    playTone('click', muted);
                    setWriterPrompt(example);
                    setSafetyAlert(null);
                    setUnsupportedFeedback(null);
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-900 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>

            {/* Semáforo de Qualidade + Partes Realmente Reconhecidas */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">
                  Partes reconhecidas no seu comando ({promptQuality.starsCount}/3 estrelas)
                </span>
                <div className="flex items-center gap-1" aria-label={`${promptQuality.starsCount} de 3 estrelas de qualidade`}>
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-5 h-5 ${
                        promptQuality.starsCount >= n
                          ? 'text-amber-500 fill-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div
                  className={`rounded-lg border px-3 py-2 font-semibold ${
                    previewParsed.recognized.character
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50/70 text-amber-950'
                  }`}
                >
                  {previewParsed.recognized.character ? (
                    <>
                      ★ Personagem reconhecido: {CHARACTER_META[previewParsed.character].emoji}{' '}
                      {previewParsed.characterLabel}
                      {previewParsed.secondaryCharacter
                        ? ` + ${CHARACTER_META[previewParsed.secondaryCharacter].emoji} ${previewParsed.secondaryCharacterLabel}`
                        : ''}
                    </>
                  ) : (
                    <>☆ Personagem: Não reconhecido no catálogo</>
                  )}
                </div>
                <div
                  className={`rounded-lg border px-3 py-2 font-semibold ${
                    previewParsed.recognized.action
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50/70 text-amber-950'
                  }`}
                >
                  {previewParsed.recognized.action ? (
                    <>
                      ★ Ação reconhecida: {ACTION_META[previewParsed.action].emoji}{' '}
                      {previewParsed.actionLabel}
                    </>
                  ) : (
                    <>☆ Ação: Não reconhecida no catálogo</>
                  )}
                </div>
                <div
                  className={`rounded-lg border px-3 py-2 font-semibold ${
                    previewParsed.recognized.scenario
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50/70 text-amber-950'
                  }`}
                >
                  {previewParsed.recognized.scenario ? (
                    <>
                      ★ Cenário reconhecido: {SCENARIO_META[previewParsed.scenario].emoji}{' '}
                      {previewParsed.scenarioLabel}
                    </>
                  ) : (
                    <>☆ Cenário: Não reconhecido no catálogo</>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Painel de Dicas Rápidas e Banco de Vocabulário para Enriquecer Prompts */}
        <section
          aria-label="Painel de dicas rápidas e vocabulário para prompts"
          className="rounded-2xl border border-amber-200 bg-amber-50/55 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  Dicas Rápidas &amp; Banco de Vocabulário
                </h2>
                <p className="text-xs text-slate-700">
                  Toque em qualquer expressão para enriquecer seu prompt no Modo Diretor Escritor!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => speakPtBr(PROMPT_WRITING_TIPS[tipIndex])}
                aria-label="Ouvir dica de escrita de prompt"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-amber-950 text-xs font-bold hover:bg-amber-100"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Ouvir dica</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playTone('click', muted);
                  setTipIndex((i) => (i + 1) % PROMPT_WRITING_TIPS.length);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-amber-950 text-xs font-bold hover:bg-amber-100"
              >
                Próxima dica
              </button>

              <button
                type="button"
                aria-expanded={tipsPanelOpen}
                onClick={() => {
                  playTone('click', muted);
                  setTipsPanelOpen((v) => !v);
                }}
                className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:bg-slate-50"
              >
                {tipsPanelOpen ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    <span>Recolher</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    <span>Ver palavras</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <span>💡 {PROMPT_WRITING_TIPS[tipIndex]}</span>
            {lastInsertedWord && (
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-0.5">
                + “{lastInsertedWord}” adicionado ao prompt!
              </span>
            )}
          </div>

          {tipsPanelOpen && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
              {VOCABULARY_TIP_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className={`rounded-xl border p-2.5 space-y-2 ${group.tone}`}
                >
                  <p className="text-xs font-bold">{group.title}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.words.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => handleInsertVocabularyWord(word)}
                        className={`min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors ${group.chipClass}`}
                      >
                        <Plus className="w-3 h-3 shrink-0" />
                        <span>{word}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Aviso quando partes do comando não existem no catálogo local */}
        {unsupportedFeedback && (
          <div
            role="alert"
            className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 space-y-2.5"
          >
            <p className="font-bold flex items-start gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Não foi possível gerar “{unsupportedFeedback.prompt}” ainda porque{' '}
                <strong>{unsupportedFeedback.missingParts.join(', ')}</strong> não{' '}
                {unsupportedFeedback.missingParts.length === 1 ? 'está disponível' : 'estão disponíveis'} no catálogo local do Cine Kids.
              </span>
            </p>
            <div className="space-y-1 text-xs text-amber-950">
              {unsupportedFeedback.missingParts.includes('personagem') && (
                <p>
                  <strong>Personagens disponíveis:</strong> {SUPPORTED_CHARACTERS_LIST.join(', ')}.
                </p>
              )}
              {unsupportedFeedback.missingParts.includes('ação') && (
                <p>
                  <strong>Ações disponíveis:</strong> {SUPPORTED_ACTIONS_LIST.join(', ')}.
                </p>
              )}
              {unsupportedFeedback.missingParts.includes('cenário') && (
                <p>
                  <strong>Cenários disponíveis:</strong> {SUPPORTED_SCENARIOS_LIST.join(', ')}.
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold">Sugestões compatíveis para testar:</span>
              {WRITER_EXAMPLES.slice(0, 3).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => {
                    playTone('click', muted);
                    setWriterPrompt(sug);
                    setUnsupportedFeedback(null);
                  }}
                  className="min-h-[38px] px-3 py-1 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                >
                  Usar: {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Alerta de Guardrail Escolar */}
        {safetyAlert && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs sm:text-sm font-semibold text-rose-900 flex items-start gap-2.5"
          >
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{safetyAlert}</span>
          </div>
        )}

        {/* Botão de Renderização Instantânea */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-emerald-800 font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Filtro escolar ativo · Animação de 10 segundos gerada na hora no navegador</span>
          </div>

          <button
            type="button"
            onClick={handleRenderAnimation}
            className="min-h-[48px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-colors shadow-xs"
          >
            <Wand2 className="w-4 h-4 shrink-0" />
            <span>Animar Cena Agora (10s)</span>
          </button>
        </div>
      </div>

      {/* B) PLAYER DE ANIMAÇÃO 60FPS + COMPARADOR DE CENAS + DETETIVE DIGITAL */}
      <div className="space-y-5">
        {/* Barra rápida para comparar diferentes personagens e cenários em 60fps */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700 mr-1">
              Comparar cenas 60fps:
            </span>
            {COMPARISON_PRESETS.map((preset) => {
              const isSelected =
                mode === 'blocos' &&
                whoIdx === preset.whoIdx &&
                actionIdx === preset.actionIdx &&
                whereIdx === preset.whereIdx;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    applyMagicBlocks(preset.whoIdx, preset.actionIdx, preset.whereIdx)
                  }
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                    isSelected
                      ? 'border-blue-700 bg-blue-700 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-blue-50 hover:border-blue-300'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleShuffleScene}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-bold hover:bg-amber-100 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Sortear Nova Cena</span>
          </button>
        </div>

        <ProceduralCinemaCanvas
          scene={renderedScene}
          aspectRatio={aspectRatio}
          playVersion={playVersion}
          muted={muted}
        />

        {/* Desafio Detetive Digital logo abaixo do player */}
        <div className="rounded-2xl border-2 border-teal-200 bg-white p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-teal-700 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Desafio de Alfabetização Midiática (BNCC Cultura Digital)</span>
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                Detetive Digital: Entendendo Simulações e Mídias de IA
              </h2>
            </div>
            <button
              type="button"
              aria-label="Ouvir pergunta do Detetive Digital"
              onClick={() => speakPtBr(activeQuestion.question)}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-teal-50 border border-teal-200 text-teal-800 inline-flex items-center justify-center hover:bg-teal-100 shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm font-semibold text-slate-900 leading-relaxed">
            {activeQuestion.question}
          </p>

          <div role="radiogroup" aria-label="Alternativas do Detetive Digital" className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {activeQuestion.options.map((opt, idx) => {
              const chosen = selectedChoice === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  onClick={() => {
                    playTone('click', muted);
                    setSelectedChoice(idx);
                    if (quizResult === 'wrong') setQuizResult('idle');
                  }}
                  className={`w-full min-h-[54px] text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                    chosen
                      ? 'border-teal-700 bg-teal-50 text-teal-950 ring-2 ring-teal-100'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizResult === 'wrong' && (
            <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
              Quase lá! Releia as opções pensando em como ajudar quem assiste a entender que a animação foi feita por computador.
            </p>
          )}

          {quizResult === 'correct' && (
            <div
              role="status"
              className="rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-950 space-y-1.5"
            >
              <p className="font-bold flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-700" />
                <span>Medalha Detetive Digital conquistada!</span>
              </p>
              <p>{activeQuestion.explanation}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                playTone('click', muted);
                setQuestionIdx((prev) => (prev + 1) % DETECTIVE_QUESTIONS.length);
                setSelectedChoice(null);
                setQuizResult('idle');
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Trocar pergunta
            </button>

            <button
              type="button"
              disabled={selectedChoice === null}
              onClick={handleConfirmDetectiveQuiz}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-teal-700 text-white text-xs sm:text-sm font-bold hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-500"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmar Resposta</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
