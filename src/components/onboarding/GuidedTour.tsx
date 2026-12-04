import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  FolderKanban,
  HelpCircle,
  Lock,
  Search,
  ShieldCheck,
  Volume2,
} from 'lucide-react';

export const TOUR_STORAGE_KEY = 'chrome_kids_escola_tour_seen_v1';

interface BrowserPartLesson {
  id: 'tabs' | 'nav' | 'omnibox' | 'shield';
  label: string;
  shortTitle: string;
  targetSelectors: string[];
  analogy: string;
  explanation: string;
  actionTip: string;
}

const BROWSER_PARTS: BrowserPartLesson[] = [
  {
    id: 'tabs',
    label: '1. Guias',
    shortTitle: 'Guias (Abas do Navegador)',
    targetSelectors: ['[data-tour="tabs"]'],
    analogy: 'Pense nas guias como vários cadernos abertos na sua carteira escolar.',
    explanation:
      'Um navegador de internet é o programa que abre sites para você ler, pesquisar e aprender. Com as Guias no alto da tela, você pode deixar mais de um site aberto ao mesmo tempo e trocar entre eles clicando no nome.',
    actionTip: 'O botão "+" ao lado das guias abre uma nova folha limpa para outra pesquisa.',
  },
  {
    id: 'nav',
    label: '2. Botões',
    shortTitle: 'Botões de Navegação',
    targetSelectors: ['[data-tour="nav-buttons"]', '[data-tour="mobile-nav"]'],
    analogy: 'Eles funcionam como o volante para você ir e voltar sem nunca se perder.',
    explanation:
      'A seta para a esquerda (Voltar) retorna para a página anterior. A seta para a direita (Avançar) vai para frente. A seta redonda (Recarregar) atualiza o site, e a casinha (Início) leva você direto para a Tela Inicial Segura.',
    actionTip: 'Ficou em dúvida em alguma página? Toque na casinha para voltar ao início!',
  },
  {
    id: 'omnibox',
    label: '3. Omnibox',
    shortTitle: 'Barra Mágica (Omnibox)',
    targetSelectors: ['[data-tour="omnibox"]'],
    analogy: 'É o campo onde você conta para o navegador o que quer encontrar.',
    explanation:
      'Na Omnibox você pode digitar o endereço exato de um site escolar (como ciencias.escola) ou escrever uma palavra para pesquisar, como "sistema solar" ou "ciclo da água", e apertar "Ir".',
    actionTip: 'Abaixo da barra ficam os Favoritos da Escola para entrar nos jogos 3D com um clique.',
  },
  {
    id: 'shield',
    label: '4. Escudo',
    shortTitle: 'Cadeado Verde e Busca Segura',
    targetSelectors: ['[data-tour="omnibox"]', '[data-tour="bookmarks"]'],
    analogy: 'É o cinto de segurança que protege você enquanto navega na internet.',
    explanation:
      'Antes de qualquer página abrir, o navegador escolar confere se o endereço é confiável. O cadeado verde confirma que o site é seguro, e o Escudo bloqueia automaticamente links falsos ou conteúdos impróprios.',
    actionTip: 'Agora clique em todas as 4 partes acima para liberar o Desafio de Segurança!',
  },
];

interface SafetyQuestion {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongHint: string;
}

const SAFETY_QUESTIONS: SafetyQuestion[] = [
  {
    id: 'q-dados-pessoais',
    scenario:
      'Imagine que você está pesquisando para um trabalho da escola e aparece uma janelinha pedindo seu nome completo, endereço da sua casa e o nome da sua escola para ganhar figurinhas.',
    question: 'O que você deve fazer nessa situação?',
    options: [
      'Preencher todos os meus dados bem rápido para ganhar o brinde.',
      'Não digitar nenhum dado pessoal, fechar a página e avisar um adulto ou professor.',
      'Escrever só o endereço da minha casa e deixar o resto em branco.',
    ],
    correctIndex: 1,
    explanation:
      'Muito bem! Seu nome completo, endereço, telefone, escola e senhas são informações privadas. Nunca devemos compartilhar dados pessoais em sites desconhecidos.',
    wrongHint:
      'Atenção! Releia a situação: nunca é seguro entregar endereço ou informações pessoais na internet em troca de brindes. Tente escolher a opção mais segura.',
  },
  {
    id: 'q-link-premio',
    scenario:
      'Enquanto você olhava um site, surgiu um botão enorme dizendo: "PARABÉNS! CLIQUE AQUI AGORA PARA GANHAR UM CELULAR GRÁTIS E BAIXAR UM ARQUIVO!"',
    question: 'Qual é a atitude correta de um Detetive Digital?',
    options: [
      'Desconfiar, não clicar no link e não baixar arquivos desconhecidos.',
      'Clicar várias vezes para ver se o celular chega em casa.',
      'Baixar o arquivo correndo antes que o aviso desapareça.',
    ],
    correctIndex: 0,
    explanation:
      'Excelente leitura! Promessas exageradas de prêmios grátis costumam ser armadilhas para instalar programas ruins no aparelho ou enganar crianças.',
    wrongHint:
      'Cuidado! Links que prometem prêmios grátis ou pedem para baixar arquivos desconhecidos são armadilhas digitais. Leia novamente e tente outra resposta.',
  },
  {
    id: 'q-conteudo-estranho',
    scenario:
      'Você clicou em uma página por engano e apareceu uma imagem assustadora ou uma mensagem estranha pedindo a senha do seu responsável.',
    question: 'Como você deve agir imediatamente?',
    options: [
      'Ficar com vergonha e guardar segredo sem contar para ninguém.',
      'Digitar a senha para a mensagem ir embora.',
      'Sair da página usando o botão Voltar ou Início e contar na hora para um adulto de confiança.',
    ],
    correctIndex: 2,
    explanation:
      'Perfeito! Você nunca precisa enfrentar algo estranho na internet sozinho. Voltar para um lugar seguro e avisar pais ou professores é sempre a melhor escolha.',
    wrongHint:
      'Lembre-se: senhas são segredo e adultos de confiança estão sempre prontos para ajudar você na internet. Releia as opções e escolha novamente.',
  },
];

const QUESTION_READ_SECONDS = 4;
const EXPLANATION_READ_SECONDS = 4;

interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface GuidedTourProps {
  isOpen: boolean;
  onComplete: (earnedStars: number) => void;
  onStepChange?: () => void;
  onCorrectAnswer?: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  isOpen,
  onComplete,
  onStepChange,
  onCorrectAnswer,
}) => {
  const [phase, setPhase] = useState<'explore' | 'quiz'>('explore');

  // Fase 1: Explicação interativa clicável sobre como funcionam os navegadores
  const [activePartId, setActivePartId] = useState<BrowserPartLesson['id'] | null>(null);
  const [exploredParts, setExploredParts] = useState<BrowserPartLesson['id'][]>([]);

  // Fase 2: Perguntas de segurança com leitura obrigatória antes de avançar
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionTimer, setQuestionTimer] = useState(QUESTION_READ_SECONDS);
  const [questionReadConfirmed, setQuestionReadConfirmed] = useState(false);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [wrongAttempt, setWrongAttempt] = useState(false);

  const [explanationTimer, setExplanationTimer] = useState(EXPLANATION_READ_SECONDS);
  const [explanationReadConfirmed, setExplanationReadConfirmed] = useState(false);

  const [rect, setRect] = useState<HighlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });

  const activePart = BROWSER_PARTS.find((p) => p.id === activePartId) || null;
  const currentQuestion = SAFETY_QUESTIONS[questionIndex];
  const allPartsExplored = exploredParts.length === BROWSER_PARTS.length;

  // Reseta estado interno quando o tour é aberto
  useEffect(() => {
    if (!isOpen) return;
    setPhase('explore');
    setActivePartId(null);
    setExploredParts([]);
    setQuestionIndex(0);
    setQuestionTimer(QUESTION_READ_SECONDS);
    setQuestionReadConfirmed(false);
    setSelectedOption(null);
    setAnsweredCorrectly(false);
    setWrongAttempt(false);
    setExplanationTimer(EXPLANATION_READ_SECONDS);
    setExplanationReadConfirmed(false);
  }, [isOpen]);

  // Cancela síntese de voz ao fechar ou trocar passo
  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    if (!isOpen) stopSpeech();
    return () => stopSpeech();
  }, [isOpen, phase, activePartId, questionIndex, stopSpeech]);

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'pt-BR';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  // Cronômetro de leitura da pergunta (Fase 2)
  useEffect(() => {
    if (!isOpen || phase !== 'quiz' || questionTimer <= 0) return;
    const id = window.setInterval(() => {
      setQuestionTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, phase, questionTimer]);

  // Cronômetro de leitura da explicação após acerto (Fase 2)
  useEffect(() => {
    if (!isOpen || phase !== 'quiz' || !answeredCorrectly || explanationTimer <= 0) return;
    const id = window.setInterval(() => {
      setExplanationTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, phase, answeredCorrectly, explanationTimer]);

  // Mede o elemento real do navegador na Fase 1 quando o aluno clica em uma parte
  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ width: vw, height: vh });

    if (phase !== 'explore' || !activePart) {
      setRect(null);
      return;
    }

    let foundEl: HTMLElement | null = null;
    for (const selector of activePart.targetSelectors) {
      const candidate = document.querySelector<HTMLElement>(selector);
      if (candidate) {
        const box = candidate.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          foundEl = candidate;
          break;
        }
      }
    }

    if (foundEl) {
      const box = foundEl.getBoundingClientRect();
      const pad = 6;
      setRect({
        top: Math.max(4, box.top - pad),
        left: Math.max(4, box.left - pad),
        width: Math.min(vw - 8, box.width + pad * 2),
        height: Math.min(vh - 8, box.height + pad * 2),
      });
    } else {
      setRect(null);
    }
  }, [activePart, isOpen, phase]);

  useLayoutEffect(() => {
    measureTarget();
  }, [measureTarget]);

  useEffect(() => {
    if (!isOpen) return;
    const handleResize = () => measureTarget();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
    };
  }, [isOpen, measureTarget]);

  const handleSelectPart = (partId: BrowserPartLesson['id']) => {
    setActivePartId(partId);
    onStepChange?.();
    setExploredParts((prev) => (prev.includes(partId) ? prev : [...prev, partId]));
  };

  const handleStartQuiz = () => {
    stopSpeech();
    onStepChange?.();
    setPhase('quiz');
    setQuestionIndex(0);
    setQuestionTimer(QUESTION_READ_SECONDS);
    setQuestionReadConfirmed(false);
    setSelectedOption(null);
    setAnsweredCorrectly(false);
    setWrongAttempt(false);
    setExplanationTimer(EXPLANATION_READ_SECONDS);
    setExplanationReadConfirmed(false);
  };

  const handleChooseOption = (idx: number) => {
    if (!questionReadConfirmed || answeredCorrectly) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setAnsweredCorrectly(true);
      setWrongAttempt(false);
      setExplanationTimer(EXPLANATION_READ_SECONDS);
      setExplanationReadConfirmed(false);
      onCorrectAnswer?.();
    } else {
      setWrongAttempt(true);
      onStepChange?.();
    }
  };

  const handleAdvanceQuestion = () => {
    if (!answeredCorrectly || !explanationReadConfirmed) return;
    stopSpeech();
    if (questionIndex < SAFETY_QUESTIONS.length - 1) {
      setQuestionIndex((prev) => prev + 1);
      setQuestionTimer(QUESTION_READ_SECONDS);
      setQuestionReadConfirmed(false);
      setSelectedOption(null);
      setAnsweredCorrectly(false);
      setWrongAttempt(false);
      setExplanationTimer(EXPLANATION_READ_SECONDS);
      setExplanationReadConfirmed(false);
      onStepChange?.();
    } else {
      onComplete(20);
    }
  };

  if (!isOpen) return null;

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Posiciona o cartão abaixo do destaque no topo durante a Fase 1, ou centralizado na Fase 2
  const isTopHighlight = phase === 'explore' && rect && rect.top < viewport.height * 0.45;
  const topOffset = isTopHighlight ? Math.min(rect.top + rect.height + 16, 175) : undefined;

  const renderPartIcon = (id: BrowserPartLesson['id']) => {
    if (id === 'tabs') return <FolderKanban className="w-4 h-4 shrink-0" />;
    if (id === 'nav') return <Compass className="w-4 h-4 shrink-0" />;
    if (id === 'omnibox') return <Search className="w-4 h-4 shrink-0" />;
    return <Lock className="w-4 h-4 shrink-0" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center p-3 sm:p-5 overflow-y-auto"
      style={{
        alignItems: isTopHighlight ? 'flex-start' : 'center',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guided-tour-heading"
    >
      {/* Fundo escuro / Recorte de destaque sobre o elemento real do navegador (sem backdrop-filter) */}
      {rect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-xl border-2 border-amber-400 pointer-events-none transition-all duration-200 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.66)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-slate-900/68" />
      )}

      {/* Cartão Principal Interativo */}
      <div
        className="relative z-10 w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 text-slate-900 my-auto"
        style={topOffset ? { marginTop: topOffset } : undefined}
      >
        {phase === 'explore' ? (
          /* FASE 1: EXPLICAÇÃO INTERATIVA AO CLICAR SOBRE COMO FUNCIONAM OS NAVEGADORES */
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-semibold text-blue-700">
                Etapa 1 de 2 · Como funciona um navegador?
              </span>
              <span className="font-mono tabular-nums">
                {exploredParts.length}/{BROWSER_PARTS.length} partes descobertas
              </span>
            </div>

            <h2
              id="guided-tour-heading"
              className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-slate-900 leading-tight"
            >
              Toque em cada parte do navegador para descobrir como ela funciona
            </h2>

            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              O navegador é a janela mágica que leva você aos sites da internet. Clique nos 4 botões abaixo e veja o destaque iluminar o Chrome Kids lá em cima!
            </p>

            {/* Botões interativos clicáveis das 4 partes do navegador */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BROWSER_PARTS.map((part) => {
                const isSelected = activePartId === part.id;
                const isVisited = exploredParts.includes(part.id);
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => handleSelectPart(part.id)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-1.5 ${
                      isSelected
                        ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                        : isVisited
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-blue-400 hover:bg-blue-50/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                      {renderPartIcon(part.id)}
                      {part.label}
                    </span>
                    {isVisited && (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-amber-300' : 'text-emerald-600'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Painel de Explicação da Parte Clicada */}
            {activePart ? (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/50 p-4 sm:p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {activePart.shortTitle}
                    </h3>
                    <p className="text-xs font-semibold text-blue-800 mt-0.5">
                      {activePart.analogy}
                    </p>
                  </div>
                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() =>
                        speakText(
                          `${activePart.shortTitle}. ${activePart.analogy} ${activePart.explanation}`
                        )
                      }
                      aria-label="Ouvir explicação em voz alta"
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-xs font-semibold text-blue-800 hover:bg-blue-50 whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                      Ouvir
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-800 leading-relaxed">{activePart.explanation}</p>

                <div className="pt-2 border-t border-blue-200/70 flex items-start gap-2 text-xs text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{activePart.actionTip}</span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                <HelpCircle className="w-6 h-6 text-blue-600 mx-auto" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Comece clicando em “1. Guias” acima!
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Ao clicar em cada item, vamos iluminar essa parte no navegador e explicar para que ela serve.
                </p>
              </div>
            )}

            {/* Rodapé Fase 1 */}
            <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                {allPartsExplored
                  ? 'Excelente! Você já conhece as 4 partes do navegador.'
                  : `Explore as ${BROWSER_PARTS.length - exploredParts.length} parte(s) que faltam para seguir ao Desafio de Segurança.`}
              </p>

              <button
                type="button"
                onClick={handleStartQuiz}
                disabled={!allPartsExplored}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Ir para Perguntas de Segurança</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* FASE 2: PERGUNTAS DE SEGURANÇA NA INTERNET COM LEITURA OBRIGATÓRIA */
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-semibold text-emerald-700">
                Etapa 2 de 2 · Desafio de Segurança na Internet
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-700">
                Pergunta {questionIndex + 1} de {SAFETY_QUESTIONS.length}
              </span>
            </div>

            {/* Barra de progresso das perguntas */}
            <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
              {SAFETY_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx < questionIndex
                      ? 'bg-emerald-600'
                      : idx === questionIndex
                        ? 'bg-blue-700'
                        : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            {/* Situação e Pergunta para Leitura */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                  <BookOpenCheck className="w-4 h-4 shrink-0" />
                  Leia com calma antes de responder
                </p>
                {canSpeak && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText(`${currentQuestion.scenario} ${currentQuestion.question}`)
                    }
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Ouvir
                  </button>
                )}
              </div>

              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                {currentQuestion.scenario}
              </p>

              <h2
                id="guided-tour-heading"
                className="mt-2.5 font-display text-lg font-bold text-slate-900 leading-snug"
              >
                {currentQuestion.question}
              </h2>

              {/* Trava de Leitura da Pergunta */}
              {!questionReadConfirmed && (
                <div className="mt-3.5 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all duration-500"
                        style={{
                          width: `${
                            ((QUESTION_READ_SECONDS - questionTimer) / QUESTION_READ_SECONDS) * 100
                          }%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                      {questionTimer > 0
                        ? `Tempo de leitura: ${questionTimer}s...`
                        : 'Leitura concluída! Confirme ao lado para responder.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={questionTimer > 0}
                    onClick={() => {
                      setQuestionReadConfirmed(true);
                      onStepChange?.();
                    }}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Já li a pergunta
                  </button>
                </div>
              )}
            </div>

            {/* Opções de Resposta (liberadas somente após confirmar leitura da pergunta) */}
            <div className="mt-4 space-y-2">
              {currentQuestion.options.map((opt, idx) => {
                const isChosen = selectedOption === idx;
                const isCorrectChoice = answeredCorrectly && idx === currentQuestion.correctIndex;
                const isWrongChoice = wrongAttempt && isChosen && idx !== currentQuestion.correctIndex;

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!questionReadConfirmed || answeredCorrectly}
                    onClick={() => handleChooseOption(idx)}
                    className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                      !questionReadConfirmed
                        ? 'border-slate-200 bg-slate-100/80 text-slate-400 cursor-not-allowed'
                        : isCorrectChoice
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                          : isWrongChoice
                            ? 'border-rose-400 bg-rose-50 text-rose-900'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-blue-500 hover:bg-blue-50/50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Dica caso erre */}
            {wrongAttempt && !answeredCorrectly && (
              <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs sm:text-sm text-amber-950 leading-relaxed">
                {currentQuestion.wrongHint}
              </div>
            )}

            {/* Explicação obrigatória após acertar antes de liberar a próxima pergunta */}
            {answeredCorrectly && (
              <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Resposta Certa! Leia a explicação para continuar:</span>
                  </div>
                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => speakText(currentQuestion.explanation)}
                      className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 bg-white text-xs font-semibold text-emerald-900 hover:bg-emerald-50 whitespace-nowrap shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Ouvir
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-800 leading-relaxed">
                  {currentQuestion.explanation}
                </p>

                <div className="pt-2 border-t border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {!explanationReadConfirmed ? (
                    <>
                      <div className="flex-1">
                        <div className="h-2 w-full rounded-full bg-emerald-200/70 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 transition-all duration-500"
                            style={{
                              width: `${
                                ((EXPLANATION_READ_SECONDS - explanationTimer) /
                                  EXPLANATION_READ_SECONDS) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-emerald-900 font-mono tabular-nums">
                          {explanationTimer > 0
                            ? `Leia a dica de segurança (${explanationTimer}s)...`
                            : 'Marque que você leu para liberar o próximo passo.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={explanationTimer > 0}
                        onClick={() => {
                          setExplanationReadConfirmed(true);
                          onStepChange?.();
                        }}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Li a explicação
                      </button>
                    </>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Leitura confirmada!
                      </span>

                      <button
                        type="button"
                        onClick={handleAdvanceQuestion}
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        {questionIndex < SAFETY_QUESTIONS.length - 1 ? (
                          <>
                            <span>Próxima Pergunta</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        ) : (
                          <>
                            <Award className="w-4 h-4 text-amber-300" />
                            <span>Começar a Navegar (+20 estrelas)</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
