import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { SiteId } from '../../types/browser';

interface BrowserLoadingSkeletonProps {
  targetSiteId: SiteId;
}

export const BrowserLoadingSkeleton: React.FC<BrowserLoadingSkeletonProps> = ({
  targetSiteId,
}) => {
  const is3DPortal =
    targetSiteId === 'sistema-solar' ||
    targetSiteId === 'ciclo-agua' ||
    targetSiteId === 'planta-3d' ||
    targetSiteId === 'relevo-3d' ||
    targetSiteId === 'globo-3d' ||
    targetSiteId === 'solidos-3d';

  const isSearch = targetSiteId === 'busca-resultados';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando página segura"
      className={`relative w-full ${is3DPortal ? 'h-full flex flex-col' : ''}`}
    >
      {/* Barra fina de progresso no topo do viewport estilo Chrome */}
      <div className="sticky top-0 z-20 h-[3px] w-full bg-slate-200 overflow-hidden shrink-0">
        <div className="h-full w-2/3 bg-blue-600 rounded-r-full animate-[chromeLoadBar_380ms_cubic-bezier(0.16,1,0.3,1)_forwards]" />
      </div>

      {is3DPortal ? (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
            <div className="h-5 w-64 sm:w-80 rounded bg-slate-200 skeleton-shimmer" />
            <div className="h-9 w-28 rounded-lg bg-slate-200 skeleton-shimmer" />
          </div>

          <div className="flex-1 min-h-[420px] w-full bg-slate-100 p-5 flex flex-col justify-between">
            <div className="w-72 max-w-full rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
              <div className="h-3 w-32 rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-5 w-48 rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-3 w-full rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-3 w-4/5 rounded bg-slate-200 skeleton-shimmer" />
            </div>

            <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
              <ShieldCheck className="w-6 h-6 text-blue-600" />
              <span className="text-xs font-medium">
                Verificando conexão segura e preparando cenário 3D...
              </span>
            </div>

            <div className="mx-auto w-full max-w-xl h-14 rounded-xl bg-white border border-slate-200 skeleton-shimmer" />
          </div>
        </div>
      ) : isSearch ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-5">
          <div className="pb-4 border-b border-slate-200 space-y-2">
            <div className="h-3.5 w-64 rounded bg-slate-200 skeleton-shimmer" />
            <div className="h-7 w-72 rounded-lg bg-slate-200 skeleton-shimmer" />
          </div>
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5"
            >
              <div className="h-3 w-52 rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-5 w-80 max-w-full rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-3.5 w-full rounded bg-slate-100 skeleton-shimmer" />
              <div className="h-3.5 w-3/4 rounded bg-slate-100 skeleton-shimmer" />
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
              <div className="h-3.5 w-56 rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-9 w-5/6 rounded-lg bg-slate-200 skeleton-shimmer" />
              <div className="h-4 w-full rounded bg-slate-200 skeleton-shimmer" />
              <div className="h-4 w-4/5 rounded bg-slate-200 skeleton-shimmer" />
              <div className="pt-2 flex gap-2.5">
                <div className="h-12 flex-1 rounded-xl bg-slate-200 skeleton-shimmer" />
                <div className="h-12 w-32 rounded-xl bg-slate-200 skeleton-shimmer" />
              </div>
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-slate-200 min-h-[210px] skeleton-shimmer" />
          </div>

          <div className="space-y-4">
            <div className="h-5 w-52 rounded bg-slate-200 skeleton-shimmer" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((card) => (
                <div
                  key={card}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 min-h-[138px]"
                >
                  <div className="h-3 w-28 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="h-5 w-44 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="h-3.5 w-full rounded bg-slate-100 skeleton-shimmer" />
                  <div className="h-3.5 w-2/3 rounded bg-slate-100 skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
