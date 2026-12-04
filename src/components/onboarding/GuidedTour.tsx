import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Compass,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';

export const TOUR_STORAGE_KEY = 'chrome_kids_escola_tour_seen_v1';

interface TourStep {
  id: string;
  targetSelectors: string[];
  title: string;
  description: string;
  tip: string;
  icon: 'nav' | 'omnibox' | 'bookmarks' | 'missions';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'nav-buttons',
    targetSelectors: ['[data-tour="nav-buttons"]', '[data-tour="mobile-nav"]'],
    title: 'Botões de Navegação',
    description:
      'Use as setas para Voltar ou Avançar entre as páginas que você visitou. O botão de casinha leva você de volta para a Tela Inicial Segura a qualquer momento.',
    tip: 'Se quiser atualizar uma página ou um laboratório 3D, toque na seta redonda de Recarregar.',
    icon: 'nav',
  },
  {
    id: 'omnibox',
    targetSelectors: ['[data-tour="omnibox"]'],
    title: 'Barra Mágica (Omnibox) e Busca Segura',
    description:
      'Aqui você pode digitar o endereço de um site escolar ou pesquisar qualquer tema de ciências, como "sistema solar", "ciclo da água" ou "plantas".',
    tip: 'O cadeado verde mostra que a Busca Segura está ativa e bloqueia automaticamente páginas impróprias.',
    icon: 'omnibox',
  },
  {
    id: 'bookmarks',
    targetSelectors: ['[data-tour="bookmarks"]'],
    title: 'Atalhos dos Portais da Escola',
    description:
      'Nesta barra ficam os sites educativos favoritos da turma. Basta um toque para abrir os laboratórios de ciências em 3D ou a enciclopédia.',
    tip: 'Você também pode abrir até 4 guias diferentes lá no alto usando o botão +.',
    icon: 'bookmarks',
  },
  {
    id: 'missions',
    targetSelectors: ['[data-tour="missions-trigger"]', '[data-tour="mobile-missions"]'],
    title: 'Diário de Missões e Medalhas',
    description:
      'Explore os laboratórios 3D, responda aos desafios e acompanhe seu progresso aqui para ganhar estrelas e conquistar medalhas escolares.',
    tip: 'Nenhum dado pessoal seu é salvo ou enviado para a internet — tudo é protegido pela escola.',
    icon: 'missions',
  },
];

interface HighlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface GuidedTourProps {
  isOpen: boolean;
  onComplete: () => void;
  onStepChange?: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  isOpen,
  onComplete,
  onStepChange,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<HighlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });

  const currentStep = TOUR_STEPS[stepIndex];

  const measureTarget = useCallback(() => {
    if (!isOpen || !currentStep) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ width: vw, height: vh });

    let foundEl: HTMLElement | null = null;
    for (const selector of currentStep.targetSelectors) {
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
  }, [currentStep, isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    setStepIndex(0);
  }, [isOpen]);

  useLayoutEffect(() => {
    measureTarget();
  }, [measureTarget, stepIndex]);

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

  const handleNext = useCallback(() => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
      onStepChange?.();
    } else {
      onComplete();
    }
  }, [onComplete, onStepChange, stepIndex]);

  const handlePrev = useCallback(() => {
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
      onStepChange?.();
    }
  }, [onStepChange, stepIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onComplete();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, isOpen, onComplete]);

  if (!isOpen || !currentStep) return null;

  // Calcula posição do cartão explicativo evitando cortes na tela
  const cardWidth = Math.min(410, viewport.width - 24);
  const estimatedCardHeight = 290;
  let cardTop = Math.max(16, (viewport.height - estimatedCardHeight) / 2);
  let cardLeft = (viewport.width - cardWidth) / 2;

  if (rect) {
    const spaceBelow = viewport.height - (rect.top + rect.height);
    const spaceAbove = rect.top;

    if (spaceBelow >= estimatedCardHeight + 20) {
      cardTop = rect.top + rect.height + 14;
    } else if (spaceAbove >= estimatedCardHeight + 20) {
      cardTop = Math.max(12, rect.top - estimatedCardHeight - 14);
    } else {
      cardTop = Math.max(12, (viewport.height - estimatedCardHeight) / 2);
    }

    const centeredLeft = rect.left + rect.width / 2 - cardWidth / 2;
    cardLeft = Math.max(12, Math.min(centeredLeft, viewport.width - cardWidth - 12));
  }

  const renderStepIcon = () => {
    if (currentStep.icon === 'nav') return <Compass className="w-5 h-5 text-blue-700" />;
    if (currentStep.icon === 'omnibox') return <Lock className="w-5 h-5 text-emerald-700" />;
    if (currentStep.icon === 'bookmarks') return <Bookmark className="w-5 h-5 text-sky-700" />;
    return <Award className="w-5 h-5 text-amber-600" />;
  };

  const isLastStep = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guided-tour-title"
    >
      {/* Camada de destaque sem backdrop-filter (seguro sobre WebGL e leve em tablets escolares) */}
      {rect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-xl border-2 border-amber-400 pointer-events-none transition-all duration-200 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.62)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-slate-900/62" />
      )}

      {/* Área clicável para não disparar cliques acidentais fora durante o tour */}
      <div className="fixed inset-0" aria-hidden="true" />

      {/* Cartão do Tour Guiado */}
      <div
        className="fixed z-10 rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 text-slate-900 transition-all duration-200 ease-out"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              {renderStepIcon()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">
                Tour Guiado · Passo{' '}
                <span className="font-mono tabular-nums font-semibold text-slate-700">
                  {stepIndex + 1} de {TOUR_STEPS.length}
                </span>
              </p>
              <h2
                id="guided-tour-title"
                className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug"
              >
                {currentStep.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            aria-label="Fechar tour guiado"
            className="min-h-[40px] min-w-[40px] -mt-1 -mr-1 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-700 leading-relaxed">{currentStep.description}</p>

        <div className="mt-3.5 rounded-xl bg-blue-50/75 border border-blue-200/80 p-3 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 leading-relaxed">{currentStep.tip}</p>
        </div>

        {/* Barra de progresso limpa */}
        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {TOUR_STEPS.map((step, idx) => (
            <div
              key={step.id}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx <= stepIndex ? 'bg-blue-700' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Controles do Tour */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[44px] px-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Pular tour
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                Anterior
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isLastStep ? 'Começar a Explorar' : 'Próximo'}</span>
              {!isLastStep && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
