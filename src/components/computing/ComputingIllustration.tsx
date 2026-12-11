import React from 'react';
import { ComputingIllustrationId } from '../../types/browser';

interface ComputingIllustrationProps {
  id: ComputingIllustrationId;
  alt: string;
  compact?: boolean;
}

export const ComputingIllustration: React.FC<ComputingIllustrationProps> = ({
  id,
  alt,
  compact = false,
}) => {
  const sizeClass = compact ? 'w-24 h-20' : 'w-full max-w-[260px] h-36';

  const renderGraphic = () => {
    switch (id) {
      case 'lab-shapes':
        return (
          <>
            <circle cx="58" cy="60" r="24" fill="#2563eb" />
            <circle cx="115" cy="54" r="18" fill="#0ea5e9" stroke="#1e293b" strokeWidth="3" />
            <line x1="128" y1="68" x2="142" y2="84" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
            <rect x="160" y="34" width="60" height="22" rx="4" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
            <rect x="165" y="66" width="52" height="30" rx="4" fill="#10b981" stroke="#065f46" strokeWidth="2.5" />
          </>
        );
      case 'backpack-steps':
        return (
          <>
            <rect x="42" y="30" width="66" height="74" rx="18" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
            <rect x="54" y="64" width="42" height="28" rx="8" fill="#60a5fa" />
            <path d="M58 30 C58 14 92 14 92 30" fill="none" stroke="#1e3a8a" strokeWidth="5" />
            <rect x="132" y="26" width="90" height="22" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <text x="177" y="41" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">1. ABRIR</text>
            <rect x="132" y="54" width="90" height="22" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
            <text x="177" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e40af">2. GUARDAR</text>
            <rect x="132" y="82" width="90" height="22" rx="6" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
            <text x="177" y="97" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065f46">3. FECHAR</text>
          </>
        );
      case 'algorithm-robot':
      case 'repeat-loop':
      case 'nested-loops':
      case 'library-loop':
      case 'if-else-flow':
        return (
          <>
            <rect x="34" y="36" width="52" height="46" rx="10" fill="#1d4ed8" />
            <circle cx="50" cy="54" r="6" fill="#fef08a" />
            <circle cx="70" cy="54" r="6" fill="#fef08a" />
            <rect x="48" y="68" width="24" height="5" rx="2" fill="#93c5fd" />
            <line x1="60" y1="22" x2="60" y2="36" stroke="#1d4ed8" strokeWidth="4" />
            <circle cx="60" cy="19" r="5" fill="#f59e0b" />
            <path d="M102 58 L138 58" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <polygon points="138,51 150,58 138,65" fill="#0f172a" />
            <rect x="158" y="28" width="76" height="24" rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
            <text x="196" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">PASSO 1</text>
            <rect x="158" y="60" width="76" height="24" rx="6" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
            <text x="196" y="76" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065f46">PASSO 2</text>
          </>
        );
      case 'notice-formats':
        return (
          <>
            {/* Cartão 1: Texto */}
            <rect x="18" y="24" width="66" height="74" rx="8" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
            <text x="51" y="41" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1d4ed8">TEXTO</text>
            <line x1="28" y1="53" x2="74" y2="53" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="28" y1="65" x2="68" y2="65" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="28" y1="77" x2="62" y2="77" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />

            {/* Cartão 2: Pictograma (Folha + Lupa + Sol) */}
            <rect x="97" y="24" width="66" height="74" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" />
            <circle cx="144" cy="40" r="8" fill="#f59e0b" />
            <path d="M110 74 C110 54 128 48 136 60 C128 74 118 78 110 74 Z" fill="#16a34a" />
            <circle cx="136" cy="70" r="10" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="143" y1="77" x2="152" y2="86" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />

            {/* Cartão 3: Áudio (Alto-falante) */}
            <rect x="176" y="24" width="66" height="74" rx="8" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.5" />
            <polygon points="190,54 200,54 212,44 212,78 200,68 190,68" fill="#1d4ed8" />
            <path d="M219 52 Q226 61 219 70" fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
            <path d="M226 46 Q236 61 226 76" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'symbol-code':
      case 'binary-image':
      case 'pixel-rgb':
        return (
          <>
            <rect x="26" y="26" width="60" height="68" rx="8" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
            <line x1="36" y1="44" x2="76" y2="44" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
            <line x1="36" y1="58" x2="70" y2="58" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <line x1="36" y1="72" x2="64" y2="72" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <rect x="100" y="26" width="60" height="68" rx="8" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
            <circle cx="130" cy="54" r="14" fill="#f59e0b" />
            <polygon points="130,72 118,86 142,86" fill="#059669" />
            <rect x="174" y="26" width="60" height="68" rx="8" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2.5" />
            <text x="204" y="56" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e3a8a">01</text>
            <text x="204" y="78" textAnchor="middle" fontSize="16" fontWeight="800" fill="#dc2626">RGB</text>
          </>
        );
      case 'safe-shield':
      case 'device-care':
      case 'privacy-chat':
      case 'ethical-form':
      case 'source-check':
      case 'news-detective':
      case 'license-credits':
        return (
          <>
            <path
              d="M130 16 L186 36 L180 78 C176 96 152 108 130 114 C108 108 84 96 80 78 L74 36 Z"
              fill="#0f766e"
              stroke="#134e4a"
              strokeWidth="3"
            />
            <path d="M110 64 L124 78 L154 46" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'matrix-map':
      case 'vote-chart':
      case 'data-structures':
      case 'book-catalog':
      case 'book-list':
        return (
          <>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={48 + c * 42}
                  y={22 + r * 28}
                  width="36"
                  height="22"
                  rx="4"
                  fill={(r === 1 && c === 2) ? '#2563eb' : '#e2e8f0'}
                  stroke="#475569"
                  strokeWidth="1.5"
                />
              ))
            )}
          </>
        );
      case 'school-graph':
        return (
          <>
            <line x1="60" y1="64" x2="130" y2="30" stroke="#334155" strokeWidth="4" />
            <line x1="60" y1="64" x2="130" y2="96" stroke="#334155" strokeWidth="4" />
            <line x1="130" y1="30" x2="205" y2="64" stroke="#ef4444" strokeWidth="4" strokeDasharray="6 4" />
            <line x1="130" y1="96" x2="205" y2="64" stroke="#059669" strokeWidth="4" />
            <circle cx="60" cy="64" r="16" fill="#2563eb" />
            <circle cx="130" cy="30" r="16" fill="#f59e0b" />
            <circle cx="130" cy="96" r="16" fill="#10b981" />
            <circle cx="205" cy="64" r="16" fill="#7c3aed" />
          </>
        );
      default:
        return (
          <>
            <rect x="44" y="26" width="110" height="68" rx="10" fill="#1e293b" />
            <rect x="52" y="34" width="94" height="52" rx="6" fill="#38bdf8" />
            <rect x="78" y="94" width="42" height="10" rx="3" fill="#475569" />
            <rect x="172" y="38" width="46" height="58" rx="8" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
            <circle cx="195" cy="64" r="12" fill="#e0f2fe" />
          </>
        );
    }
  };

  return (
    <figure className="flex flex-col items-center gap-1.5">
      <svg
        viewBox="0 0 260 124"
        role="img"
        aria-label={alt}
        className={`${sizeClass} rounded-xl border border-slate-200 bg-slate-50`}
      >
        <title>{alt}</title>
        {renderGraphic()}
      </svg>
      {!compact && (
        <figcaption className="text-[11px] text-slate-600 text-center max-w-[260px] leading-snug">
          {alt}
        </figcaption>
      )}
    </figure>
  );
};
