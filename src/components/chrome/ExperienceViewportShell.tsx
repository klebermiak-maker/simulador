import React, { useCallback, useEffect, useState } from 'react';
import { Box, Layers, Maximize2, Minimize2 } from 'lucide-react';
import { isWebGLAvailable, WEBGL_LOST_EVENT, WebGLErrorBoundary } from '../../utils/webglGuard';

interface ExperienceViewportShellProps {
  subtitle: string;
  title: string;
  statusContent?: React.ReactNode;
  darkSurface?: boolean;
  scrollableContent?: boolean;
  children: React.ReactNode;
  /** Alternativa 2D interativa opcional para experiências 3D */
  fallback2D?: React.ReactNode;
}

export const ExperienceViewportShell: React.FC<ExperienceViewportShellProps> = ({
  subtitle,
  title,
  statusContent,
  darkSurface = false,
  scrollableContent = false,
  children,
  fallback2D,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglOk, setWebglOk] = useState<boolean>(() => (fallback2D ? isWebGLAvailable() : true));
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(() =>
    fallback2D ? (isWebGLAvailable() ? '3d' : '2d') : '3d'
  );
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(() =>
    fallback2D && !isWebGLAvailable()
      ? 'Modo 3D (WebGL) indisponível neste aparelho. A versão 2D interativa foi aberta automaticamente com a mesma pontuação.'
      : null
  );

  // Ouve perda de contexto WebGL dentro do laboratório e troca automaticamente para 2D
  useEffect(() => {
    if (!fallback2D) return;
    const handleContextLost = () => {
      setWebglOk(false);
      setViewMode('2d');
      setFallbackNotice(
        'O contexto gráfico 3D foi interrompido. A versão 2D interativa foi ativada automaticamente para você continuar sua missão.'
      );
    };
    window.addEventListener(WEBGL_LOST_EVENT, handleContextLost);
    return () => window.removeEventListener(WEBGL_LOST_EVENT, handleContextLost);
  }, [fallback2D]);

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

  const show2D = Boolean(fallback2D) && (viewMode === '2d' || !webglOk);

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
      {/* Barra superior compacta com título + botão Usar versão 2D/3D + botão Tela Cheia */}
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

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {statusContent && (
            <div className={`hidden sm:block text-xs ${statusClasses}`}>{statusContent}</div>
          )}

          {fallback2D && (
            <button
              type="button"
              onClick={() => {
                if (show2D) {
                  if (webglOk) {
                    setViewMode('3d');
                    setFallbackNotice(null);
                  } else {
                    setFallbackNotice(
                      'O 3D (WebGL) não está disponível neste navegador. Continue na versão 2D para concluir a missão normalmente.'
                    );
                  }
                } else {
                  setViewMode('2d');
                }
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {show2D ? (
                <>
                  <Box className="w-3.5 h-3.5 shrink-0" />
                  <span>{webglOk ? 'Usar versão 3D' : 'Versão 2D ativa'}</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>Usar versão 2D</span>
                </>
              )}
            </button>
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

      {fallbackNotice && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs font-semibold text-amber-950 shrink-0"
        >
          {fallbackNotice}
        </div>
      )}

      {/* Palco principal ocupando 100% da área disponível */}
      {scrollableContent ? (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5">
          <div className={isFullscreen ? 'max-w-7xl mx-auto' : 'max-w-6xl mx-auto'}>
            {children}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 w-full relative overflow-hidden">
          {show2D ? (
            fallback2D
          ) : fallback2D ? (
            <WebGLErrorBoundary
              onFailure={(reason) => {
                setWebglOk(false);
                setViewMode('2d');
                setFallbackNotice(reason);
              }}
              fallback={fallback2D}
            >
              {children}
            </WebGLErrorBoundary>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
};
