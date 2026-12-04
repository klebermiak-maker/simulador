import React, { useCallback, useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface ExperienceViewportShellProps {
  subtitle: string;
  title: string;
  statusContent?: React.ReactNode;
  darkSurface?: boolean;
  scrollableContent?: boolean;
  children: React.ReactNode;
}

export const ExperienceViewportShell: React.FC<ExperienceViewportShellProps> = ({
  subtitle,
  title,
  statusContent,
  darkSurface = false,
  scrollableContent = false,
  children,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {
        // Ignora silenciosamente se o iframe bloquear a API nativa
      });
    }
  }, []);

  const enterFullscreen = useCallback(() => {
    setIsFullscreen(true);
    if (typeof document !== 'undefined' && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {
        // Fallback visual (fixed inset-0 z-50) já cobre 100% da tela com segurança
      });
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen, isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };

    const handleNativeFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleNativeFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleNativeFullscreenChange);
    };
  }, [isFullscreen]);

  const headerClasses =
    isFullscreen && darkSurface
      ? 'bg-slate-950 border-slate-800 text-white'
      : 'bg-white border-slate-200 text-slate-900';

  const subtitleClasses =
    isFullscreen && darkSurface ? 'text-sky-300' : 'text-slate-500';

  const statusClasses =
    isFullscreen && darkSurface ? 'text-slate-300' : 'text-slate-600';

  return (
    <div
      className={
        isFullscreen
          ? `fixed inset-0 z-50 flex flex-col w-screen h-screen ${
              darkSurface ? 'bg-slate-950' : 'bg-slate-50'
            }`
          : 'flex flex-col w-full h-full min-h-0'
      }
    >
      {/* Barra superior compacta com título + botão Tela Cheia */}
      <div
        className={`px-3 sm:px-5 py-2 border-b flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${headerClasses}`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h1 className="font-display text-sm sm:text-base font-bold leading-tight truncate">
              {title}
            </h1>
            <span aria-hidden="true" className={`hidden md:inline text-xs ${subtitleClasses}`}>
              ·
            </span>
            <span className={`hidden md:inline text-xs truncate ${subtitleClasses}`}>
              {subtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {statusContent && (
            <div className={`hidden sm:block text-xs ${statusClasses}`}>{statusContent}</div>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Abrir experiência em tela cheia'}
            className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isFullscreen
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
                <span>Sair da Tela Cheia</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                <span>Tela Cheia</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Palco principal ocupando 100% da área disponível */}
      {scrollableContent ? (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5">
          <div className={isFullscreen ? 'max-w-7xl mx-auto' : 'max-w-6xl mx-auto'}>
            {children}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 w-full relative overflow-hidden">{children}</div>
      )}
    </div>
  );
};
