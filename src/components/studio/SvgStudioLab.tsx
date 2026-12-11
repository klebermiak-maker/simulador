import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FolderOpen,
  Grid,
  Image as ImageIcon,
  Layers,
  Lock,
  Palette,
  RotateCcw,
  RotateCw,
  Search,
  ShieldAlert,
  Sparkles,
  Unlock,
  Volume2,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  cloneThemeLayers,
  generateLocalSceneFromPrompt,
  SAFE_SVG_SUGGESTIONS,
  STUDIO_COLOR_PALETTE,
  STUDIO_THEME_LIBRARIES,
  StudioLayer,
  StudioThemeId,
} from '../../data/svgStudioKits';
import { normalizeText } from '../../data/safeFilter';
import { SVG_NOTEBOOK_STORAGE_KEY } from '../../utils/missionDraftStorage';
import { playTone } from '../../utils/soundEffects';
import { speakPtBr } from '../../utils/speechPtBr';

interface SavedSvgNotebookEntry {
  themeId: StudioThemeId;
  layers: StudioLayer[];
  selectedLayerId: string;
  title: string;
  savedAt: string;
}

function loadSavedNotebookEntry(): SavedSvgNotebookEntry | null {
  try {
    const raw = window.localStorage.getItem(SVG_NOTEBOOK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSvgNotebookEntry>;
    if (parsed && parsed.themeId && Array.isArray(parsed.layers) && parsed.layers.length > 0) {
      return {
        themeId: parsed.themeId,
        layers: parsed.layers,
        selectedLayerId: parsed.selectedLayerId || parsed.layers[0].id,
        title: parsed.title || 'Criação salva',
        savedAt: parsed.savedAt || '',
      };
    }
  } catch {
    // Ignora JSON inválido
  }
  return null;
}

interface SvgStudioLabProps {
  muted: boolean;
  completedCreativeIds: string[];
  onCompleteCreativeMission: (missionId: string) => void;
  onTriggerConfetti?: (title: string, message: string) => void;
}

const UNSAFE_SVG_KEYWORDS = [
  'violencia',
  'sangue',
  'arma',
  'armas',
  'terror',
  'assustador',
  'guerra',
  'zumbi',
  'morte',
  'droga',
  'palavrao',
  'adulto',
  '18+',
];

function isYellowColor(hex: string): boolean {
  const lower = hex.toLowerCase();
  return lower === '#facc15' || lower === '#fde047' || lower === '#eab308';
}

function renderStudioShape(layer: StudioLayer) {
  const c = layer.color;
  const v = layer.variant ?? 0;

  switch (layer.shapeKind) {
    // ================= TEMA 1: SISTEMA SOLAR =================
    case 'solar-space':
      return (
        <g>
          <rect x={-320} y={-210} width={640} height={420} fill={c} />
          {[
            [-275, -165, 2.5],
            [-180, -140, 2],
            [-85, -180, 3],
            [35, -155, 2.2],
            [160, -175, 2.8],
            [270, -130, 2],
            [285, -20, 2.6],
            [-260, 145, 2.4],
            [-115, 165, 2],
            [75, 175, 3],
            [230, 155, 2.2],
            [15, 30, 1.8],
          ].map(([sx, sy, r]) => (
            <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={r} fill="#fef08a" opacity={0.9} />
          ))}
        </g>
      );
    case 'solar-orbits':
      return (
        <g fill="none" stroke={c} strokeDasharray="5 6" strokeWidth={1.6} opacity={0.7}>
          <ellipse cx={-242} cy={0} rx={100} ry={70} />
          <ellipse cx={-242} cy={0} rx={165} ry={108} />
          <ellipse cx={-242} cy={0} rx={240} ry={142} />
          <ellipse cx={-242} cy={0} rx={340} ry={172} />
          <ellipse cx={-242} cy={0} rx={455} ry={196} />
        </g>
      );
    case 'solar-sun':
      return (
        <g>
          <circle cx={0} cy={0} r={54} fill={c} opacity={0.25} />
          <circle cx={0} cy={0} r={42} fill={c} stroke="#fef9c3" strokeWidth={2} />
        </g>
      );
    case 'solar-mercury':
      return (
        <g>
          <circle cx={0} cy={0} r={14} fill={c} stroke="#e2e8f0" strokeWidth={1.5} />
          <circle cx={-4} cy={-3} r={3} fill="#475569" opacity={0.45} />
          <circle cx={5} cy={4} r={2.5} fill="#475569" opacity={0.45} />
        </g>
      );
    case 'solar-venus':
      return (
        <g>
          <circle cx={0} cy={0} r={19} fill={c} stroke="#fef3c7" strokeWidth={1.5} />
          <path d="M -14,-4 Q 0,-10 14,-4 M -12,6 Q 0,1 12,6" stroke="#ffffff" strokeWidth={2.5} opacity={0.5} fill="none" />
        </g>
      );
    case 'solar-earth':
      return (
        <g>
          <circle cx={0} cy={0} r={24} fill={c} stroke="#bae6fd" strokeWidth={2} />
          <path d="M -12,-8 Q -2,-16 8,-6 Q 12,4 2,12 Q -8,14 -12,-8 Z" fill="#22c55e" />
          <circle cx={10} cy={-8} r={5} fill="#22c55e" />
          {layer.labelText && (
            <text x={0} y={38} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight={800} fontFamily="sans-serif">
              {layer.labelText}
            </text>
          )}
        </g>
      );
    case 'solar-mars':
      return (
        <g>
          <circle cx={0} cy={0} r={20} fill={c} stroke="#fecaca" strokeWidth={1.5} />
          <circle cx={-6} cy={-4} r={4} fill="#991b1b" opacity={0.45} />
          <circle cx={7} cy={6} r={3} fill="#991b1b" opacity={0.45} />
        </g>
      );
    case 'solar-jupiter':
      return (
        <g>
          <circle cx={0} cy={0} r={36} fill={c} stroke="#fed7aa" strokeWidth={2} />
          <path d="M -33,-12 L 33,-12 M -35,0 L 35,0 M -31,14 L 31,14" stroke="#fef3c7" strokeWidth={5} opacity={0.65} />
          <ellipse cx={12} cy={10} rx={8} ry={5} fill="#dc2626" opacity={0.85} />
        </g>
      );
    case 'solar-saturn':
      return (
        <g>
          <ellipse cx={0} cy={0} rx={60} ry={17} fill="none" stroke="#fde68a" strokeWidth={8} />
          <circle cx={0} cy={0} r={27} fill={c} stroke="#fef9c3" strokeWidth={1.5} />
          <path d="M -56,4 Q 0,21 56,4" fill="none" stroke="#fde68a" strokeWidth={7} strokeLinecap="round" />
        </g>
      );
    case 'solar-rocket':
      return (
        <g>
          <path d="M 0,-38 C 16,-18 16,14 12,24 L -12,24 C -16,14 -16,-18 0,-38 Z" fill={c} stroke="#ffffff" strokeWidth={2} />
          <circle cx={0} cy={-7} r={8} fill="#38bdf8" stroke="#ffffff" strokeWidth={2} />
          <polygon points="-12,12 -24,28 -10,24" fill="#facc15" />
          <polygon points="12,12 24,28 10,24" fill="#facc15" />
          <polygon points="-7,24 0,40 7,24" fill="#f97316" />
        </g>
      );

    // ================= TEMA 2: CICLO DA ÁGUA =================
    case 'water-sky':
      return (
        <g>
          <rect x={-320} y={-210} width={640} height={420} fill={c} />
          <rect x={-320} y={76} width={640} height={134} fill="#dcfce7" opacity={0.5} />
        </g>
      );
    case 'water-mountains':
      return (
        <g>
          <polygon points="-140,80 -40,-78 58,80" fill={c} />
          <polygon points="-12,80 72,-56 150,80" fill={c} opacity={0.84} />
          <polygon points="-40,-78 -65,-36 -16,-36" fill="#f8fafc" opacity={0.9} />
        </g>
      );
    case 'water-river':
      return (
        <g>
          <path d="M -310,-14 Q -160,-40 0,-16 T 310,-10 L 310,58 L -310,58 Z" fill={c} />
          <path d="M -230,8 Q -170,-2 -110,8 M 30,14 Q 95,2 165,14" stroke="#e0f2fe" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.75} />
          {layer.labelText && (
            <text x={0} y={36} textAnchor="middle" fill="#ffffff" fontSize={15} fontWeight={800} fontFamily="sans-serif">
              {layer.labelText}
            </text>
          )}
        </g>
      );
    case 'water-evaporation':
      return (
        <g fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
          {[-28, 0, 28].map((dx) => (
            <g key={dx} transform={`translate(${dx}, 0)`}>
              <path d="M 0,40 Q -8,20 0,0 Q 8,-20 0,-38" />
              <polyline points="-8,-28 0,-40 8,-28" />
            </g>
          ))}
        </g>
      );
    case 'water-sun':
    case 'eco-sun':
      return (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1={0} y1={-44} x2={0} y2={-32} stroke={c} strokeWidth={6} strokeLinecap="round" transform={`rotate(${deg})`} />
          ))}
          <circle cx={0} cy={0} r={26} fill={c} stroke="#ffffff" strokeWidth={2.5} />
          <circle cx={-8} cy={-4} r={3} fill="#1e293b" />
          <circle cx={8} cy={-4} r={3} fill="#1e293b" />
          <path d="M -7,6 Q 0,13 7,6" stroke="#1e293b" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'water-white-clouds':
      return (
        <g>
          <circle cx={-50} cy={6} r={28} fill={c} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={-10} cy={-10} r={34} fill={c} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={34} cy={-2} r={29} fill={c} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={62} cy={12} r={20} fill={c} stroke="#94a3b8" strokeWidth={2} />
          <rect x={-52} y={6} width={116} height={28} rx={13} fill={c} />
          {layer.labelText && (
            <text x={6} y={14} textAnchor="middle" fill="#334155" fontSize={13} fontWeight={800} fontFamily="sans-serif">
              {layer.labelText}
            </text>
          )}
        </g>
      );
    case 'water-rain-cloud':
      return (
        <g>
          <circle cx={-42} cy={6} r={25} fill={c} stroke="#334155" strokeWidth={2} />
          <circle cx={-6} cy={-10} r={32} fill={c} stroke="#334155" strokeWidth={2} />
          <circle cx={34} cy={0} r={26} fill={c} stroke="#334155" strokeWidth={2} />
          <rect x={-44} y={6} width={86} height={25} rx={12} fill={c} />
        </g>
      );
    case 'water-rain-drops':
      return (
        <g>
          {[-42, -14, 14, 42].map((dx, i) => (
            <path
              key={dx}
              d={`M ${dx},${i % 2 === 0 ? -24 : -10} C ${dx - 8},${i % 2 === 0 ? -4 : 10} ${dx - 8},${i % 2 === 0 ? 12 : 24} ${dx},${i % 2 === 0 ? 12 : 24} C ${dx + 8},${i % 2 === 0 ? 12 : 24} ${dx + 8},${i % 2 === 0 ? -4 : 10} ${dx},${i % 2 === 0 ? -24 : -10} Z`}
              fill={c}
            />
          ))}
        </g>
      );

    // ================= TEMA 3: FÁBRICA DE ROBÔS =================
    case 'robot-bg':
      return (
        <g>
          <rect x={-320} y={-210} width={640} height={420} fill={c} />
          <rect x={-320} y={136} width={640} height={74} fill="#cbd5e1" />
        </g>
      );
    case 'robot-gears':
      return (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect key={deg} x={-6} y={-40} width={12} height={16} rx={3} fill={c} transform={`rotate(${deg})`} />
          ))}
          <circle cx={0} cy={0} r={28} fill={c} stroke="#334155" strokeWidth={3} />
          <circle cx={0} cy={0} r={11} fill="#f8fafc" stroke="#334155" strokeWidth={2.5} />
        </g>
      );
    case 'robot-legs':
      return v === 1 ? (
        // Variante 2: Rodas Turbo
        <g>
          <rect x={-54} y={-36} width={108} height={26} rx={10} fill="#334155" />
          <circle cx={-38} cy={8} r={26} fill={c} stroke="#0f172a" strokeWidth={4} />
          <circle cx={-38} cy={8} r={10} fill="#facc15" />
          <circle cx={38} cy={8} r={26} fill={c} stroke="#0f172a" strokeWidth={4} />
          <circle cx={38} cy={8} r={10} fill="#facc15" />
        </g>
      ) : (
        // Variante 1: Pernas Mecânicas
        <g>
          <rect x={-50} y={-42} width={32} height={70} rx={10} fill={c} stroke="#1e293b" strokeWidth={3} />
          <rect x={18} y={-42} width={32} height={70} rx={10} fill={c} stroke="#1e293b" strokeWidth={3} />
          <rect x={-60} y={22} width={48} height={20} rx={8} fill="#1e293b" />
          <rect x={12} y={22} width={48} height={20} rx={8} fill="#1e293b" />
        </g>
      );
    case 'robot-antennas':
      return v === 1 ? (
        // Radar Parabólico
        <g>
          <line x1={0} y1={24} x2={0} y2={-4} stroke="#1e293b" strokeWidth={5} />
          <path d="M -30,-6 Q 0,-30 30,-6 Z" fill={c} stroke="#1e293b" strokeWidth={3} />
          <circle cx={0} cy={-22} r={7} fill="#ef4444" stroke="#1e293b" strokeWidth={2} />
        </g>
      ) : (
        // Antena Dupla
        <g>
          <line x1={-26} y1={24} x2={-36} y2={-10} stroke="#1e293b" strokeWidth={5} strokeLinecap="round" />
          <circle cx={-36} cy={-16} r={9} fill={c} stroke="#1e293b" strokeWidth={2.5} />
          <line x1={26} y1={24} x2={36} y2={-10} stroke="#1e293b" strokeWidth={5} strokeLinecap="round" />
          <circle cx={36} cy={-16} r={9} fill={c} stroke="#1e293b" strokeWidth={2.5} />
        </g>
      );
    case 'robot-body':
      return v === 1 ? (
        // Variante 2: Escudo Redondo
        <g>
          <circle cx={0} cy={0} r={68} fill={c} stroke="#1e293b" strokeWidth={3} />
          <circle cx={0} cy={-6} r={34} fill="#e0f2fe" stroke="#1e293b" strokeWidth={2.5} />
          <polygon points="0,-24 7,-8 22,-8 10,2 14,18 0,9 -14,18 -10,2 -22,-8 -7,-8" fill="#facc15" />
        </g>
      ) : v === 2 ? (
        // Variante 3: Hexágono Espacial
        <g>
          <polygon points="-58,-64 58,-64 78,0 58,64 -58,64 -78,0" fill={c} stroke="#1e293b" strokeWidth={3} />
          <rect x={-42} y={-28} width={84} height={46} rx={10} fill="#0f172a" stroke="#38bdf8" strokeWidth={2.5} />
          <circle cx={-18} cy={-5} r={8} fill="#22c55e" />
          <circle cx={0} cy={-5} r={8} fill="#38bdf8" />
          <circle cx={18} cy={-5} r={8} fill="#facc15" />
        </g>
      ) : (
        // Variante 1: Quadrado Clássico
        <g>
          <rect x={-70} y={-64} width={140} height={128} rx={22} fill={c} stroke="#1e293b" strokeWidth={3} />
          <rect x={-42} y={-34} width={84} height={50} rx={10} fill="#e0f2fe" stroke="#1e293b" strokeWidth={2.5} />
          <circle cx={-18} cy={-10} r={9} fill="#22c55e" />
          <circle cx={14} cy={-10} r={9} fill="#facc15" />
          <rect x={-30} y={30} width={60} height={14} rx={7} fill="#ffffff" opacity={0.85} />
        </g>
      );
    case 'robot-head':
      return v === 1 ? (
        // Variante 2: Cúpula Espacial
        <g>
          <path d="M -58,32 L -58,0 A 58,52 0 0,1 58,0 L 58,32 Z" fill={c} stroke="#1e293b" strokeWidth={3} />
          <rect x={-40} y={-14} width={80} height={26} rx={13} fill="#0f172a" />
          <circle cx={-18} cy={-1} r={7} fill="#38bdf8" />
          <circle cx={18} cy={-1} r={7} fill="#38bdf8" />
          <path d="M -16,20 Q 0,28 16,20" stroke="#1e293b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </g>
      ) : v === 2 ? (
        // Variante 3: Visor Futurista
        <g>
          <rect x={-64} y={-40} width={128} height={82} rx={36} fill={c} stroke="#1e293b" strokeWidth={3} />
          <rect x={-48} y={-18} width={96} height={34} rx={16} fill="#1e293b" />
          <rect x={-32} y={-6} width={22} height={10} rx={5} fill="#22c55e" />
          <rect x={10} y={-6} width={22} height={10} rx={5} fill="#22c55e" />
          <path d="M -18,26 Q 0,34 18,26" stroke="#1e293b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        // Variante 1: Retangular Clássica
        <g>
          <rect x={-60} y={-42} width={120} height={86} rx={20} fill={c} stroke="#1e293b" strokeWidth={3} />
          <circle cx={-24} cy={-6} r={12} fill="#ffffff" stroke="#1e293b" strokeWidth={2.5} />
          <circle cx={24} cy={-6} r={12} fill="#ffffff" stroke="#1e293b" strokeWidth={2.5} />
          <circle cx={-24} cy={-6} r={5.5} fill="#0f172a" />
          <circle cx={24} cy={-6} r={5.5} fill="#0f172a" />
          <path d="M -20,22 Q 0,34 20,22" stroke="#1e293b" strokeWidth={4} fill="none" strokeLinecap="round" />
          {layer.labelText && (
            <text x={0} y={-24} textAnchor="middle" fill="#0f172a" fontSize={11} fontWeight={800} fontFamily="sans-serif">
              {layer.labelText}
            </text>
          )}
        </g>
      );
    case 'robot-arms':
      return (
        <g>
          <rect x={-136} y={-18} width={72} height={28} rx={12} fill={c} stroke="#1e293b" strokeWidth={3} />
          <circle cx={-100} cy={-4} r={7} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <circle cx={-136} cy={-4} r={13} fill="#f8fafc" stroke="#1e293b" strokeWidth={3} />
          <rect x={64} y={-18} width={72} height={28} rx={12} fill={c} stroke="#1e293b" strokeWidth={3} />
          <circle cx={100} cy={-4} r={7} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <circle cx={136} cy={-4} r={13} fill="#f8fafc" stroke="#1e293b" strokeWidth={3} />
        </g>
      );

    // ================= TEMA 4: ECOSSISTEMA E NATUREZA =================
    case 'eco-sky':
      return (
        <g>
          <rect x={-320} y={-210} width={640} height={420} fill={c} />
          <path d="M -320,90 Q -120,55 80,88 T 320,80 L 320,210 L -320,210 Z" fill="#86efac" />
        </g>
      );
    case 'eco-rainbow':
      return (
        <g fill="none" strokeWidth={12} strokeLinecap="round" opacity={0.85}>
          <path d="M -180,80 A 180,150 0 0,1 180,80" stroke={c} />
          <path d="M -166,80 A 166,136 0 0,1 166,80" stroke="#f97316" />
          <path d="M -152,80 A 152,122 0 0,1 152,80" stroke="#facc15" />
          <path d="M -138,80 A 138,108 0 0,1 138,80" stroke="#22c55e" />
          <path d="M -124,80 A 124,94 0 0,1 124,80" stroke="#38bdf8" />
        </g>
      );
    case 'eco-lake':
      return (
        <g>
          <ellipse cx={0} cy={0} rx={135} ry={38} fill={c} stroke="#e0f2fe" strokeWidth={3} />
          <path d="M -70,-4 Q -30,-12 10,-4 M 20,10 Q 55,4 90,10" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.7} />
          {layer.labelText && (
            <text x={0} y={10} textAnchor="middle" fill="#ffffff" fontSize={13} fontWeight={800} fontFamily="sans-serif">
              {layer.labelText}
            </text>
          )}
        </g>
      );
    case 'eco-trees':
      return (
        <g>
          <rect x={-52} y={8} width={22} height={78} rx={6} fill="#92400e" />
          <circle cx={-41} cy={-16} r={42} fill={c} />
          <circle cx={-66} cy={-2} r={28} fill={c} />
          <circle cx={-16} cy={-4} r={28} fill={c} />
          <rect x={36} y={24} width={18} height={62} rx={5} fill="#92400e" />
          <circle cx={45} cy={2} r={34} fill={c} opacity={0.9} />
        </g>
      );
    case 'eco-flowers':
      return (
        <g>
          {[-45, 0, 45].map((fx) => (
            <g key={fx} transform={`translate(${fx}, 0)`}>
              <line x1={0} y1={0} x2={0} y2={32} stroke="#15803d" strokeWidth={4} />
              {[0, 72, 144, 216, 288].map((deg) => (
                <circle key={deg} cx={0} cy={-11} r={7} fill={c} transform={`rotate(${deg})`} />
              ))}
              <circle cx={0} cy={0} r={6} fill="#facc15" />
            </g>
          ))}
        </g>
      );
    case 'eco-butterfly':
      return (
        <g>
          <ellipse cx={-20} cy={-10} rx={20} ry={16} fill={c} stroke="#1e293b" strokeWidth={2} />
          <ellipse cx={20} cy={-10} rx={20} ry={16} fill={c} stroke="#1e293b" strokeWidth={2} />
          <ellipse cx={-16} cy={12} rx={14} ry={11} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <ellipse cx={16} cy={12} rx={14} ry={11} fill="#facc15" stroke="#1e293b" strokeWidth={2} />
          <rect x={-4} y={-20} width={8} height={42} rx={4} fill="#1e293b" />
        </g>
      );
    case 'eco-bird':
      return (
        <g>
          <ellipse cx={0} cy={2} rx={28} ry={18} fill={c} stroke="#1e293b" strokeWidth={2} />
          <circle cx={22} cy={-8} r={13} fill={c} stroke="#1e293b" strokeWidth={2} />
          <polygon points="34,-10 46,-6 34,-2" fill="#facc15" stroke="#1e293b" strokeWidth={1.5} />
          <circle cx={26} cy={-10} r={3} fill="#0f172a" />
          <path d="M -8,0 Q -26,-24 4,-10 Z" fill="#fef08a" stroke="#1e293b" strokeWidth={1.5} />
          <polygon points="-26,2 -42,-6 -38,10" fill={c} stroke="#1e293b" strokeWidth={1.5} />
        </g>
      );
    default:
      return null;
  }
}

export const SvgStudioLab: React.FC<SvgStudioLabProps> = ({
  muted,
  completedCreativeIds,
  onCompleteCreativeMission,
  onTriggerConfetti,
}) => {
  const [activeThemeId, setActiveThemeId] = useState<StudioThemeId>('ciclo-agua');
  const [layers, setLayers] = useState<StudioLayer[]>(() => cloneThemeLayers('ciclo-agua'));
  const [selectedLayerId, setSelectedLayerId] = useState<string>('agua-nuvens-brancas');
  const [showGrid, setShowGrid] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [interactionCount, setInteractionCount] = useState(0);

  // Busca / Gerador Local de Cenas (100% gratuito e offline)
  const [promptInput, setPromptInput] = useState('');
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  const [generatorStatus, setGeneratorStatus] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [savedNotebook, setSavedNotebook] = useState<SavedSvgNotebookEntry | null>(() =>
    loadSavedNotebookEntry()
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStateRef = useRef<{
    layerId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) || layers[layers.length - 1] || null,
    [layers, selectedLayerId]
  );

  // Verificação ao vivo das 2 missões do Estúdio SVG
  const waterMissionStatus = useMemo(() => {
    if (activeThemeId !== 'ciclo-agua') return null;
    const sun = layers.find((l) => l.roleTag === 'sol');
    const clouds = layers.find((l) => l.roleTag === 'nuvens');
    const river = layers.find((l) => l.roleTag === 'rio');
    if (!sun || !clouds || !river) return null;
    const cloudsAboveRiver = clouds.visible && clouds.y <= river.y - 140;
    const sunIsYellow = sun.visible && isYellowColor(sun.color);
    return {
      cloudsAboveRiver,
      sunIsYellow,
      ready: cloudsAboveRiver && sunIsYellow,
    };
  }, [activeThemeId, layers]);

  const robotMissionStatus = useMemo(() => {
    if (activeThemeId !== 'fabrica-robos') return null;
    const bodyIdx = layers.findIndex((l) => l.roleTag === 'corpo');
    const headIdx = layers.findIndex((l) => l.roleTag === 'cabeca');
    const armsIdx = layers.findIndex((l) => l.roleTag === 'bracos');
    if (bodyIdx === -1 || headIdx === -1 || armsIdx === -1) return null;
    const ordered = bodyIdx < headIdx && headIdx < armsIdx;
    return { ready: ordered };
  }, [activeThemeId, layers]);

  const markInteracted = () => {
    setInteractionCount((c) => c + 1);
    setSavedFeedback(null);
  };

  const handleLoadTheme = (themeId: StudioThemeId) => {
    playTone('click', muted);
    const cloned = cloneThemeLayers(themeId);
    setActiveThemeId(themeId);
    setLayers(cloned);
    const firstUnlocked = cloned.find((l) => !l.locked) || cloned[0];
    if (firstUnlocked) setSelectedLayerId(firstUnlocked.id);
    setGeneratorError(null);
    setGeneratorStatus(null);
    setSavedFeedback(null);
  };

  const updateLayer = (id: string, updater: (layer: StudioLayer) => StudioLayer) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? updater(l) : l)));
    markInteracted();
  };

  const handleMoveOrder = (id: string, direction: 'up' | 'down') => {
    playTone('click', muted);
    setLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      if (prev[targetIdx]?.isBackground && direction === 'down') return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
    markInteracted();
  };

  // Arrastar e soltar (Mouse + Toque via Pointer Events)
  const handlePointerDownLayer = (e: React.PointerEvent, layer: StudioLayer) => {
    e.stopPropagation();
    setSelectedLayerId(layer.id);
    if (layer.locked || layer.isBackground) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.x,
      origY: layer.y,
    };
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent) => {
    const drag = dragStateRef.current;
    if (!drag || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = ((e.clientX - drag.startClientX) / rect.width) * 640;
    const dy = ((e.clientY - drag.startClientY) / rect.height) * 420;

    setLayers((prev) =>
      prev.map((l) =>
        l.id === drag.layerId
          ? {
              ...l,
              x: Math.round(Math.max(20, Math.min(620, drag.origX + dx))),
              y: Math.round(Math.max(20, Math.min(400, drag.origY + dy))),
            }
          : l
      )
    );
  };

  const handlePointerUpCanvas = () => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      markInteracted();
    }
  };

  // Gerador Local Instantâneo por Palavras-Chave (zero API externa!)
  const handleGenerateLocalScene = (customPrompt?: string) => {
    const text = (customPrompt ?? promptInput).trim();
    if (!text) {
      setGeneratorError('Digite uma palavra-chave (ex.: sistema solar, robô, borboleta, chuva) ou escolha um tema abaixo.');
      return;
    }

    const norm = normalizeText(text);
    if (UNSAFE_SVG_KEYWORDS.some((kw) => norm.includes(kw))) {
      playTone('block', muted);
      setGeneratorError(
        'O Escudo Chrome Kids protege você! Use temas alegres e educativos, como espaço, natureza, água ou robôs.'
      );
      return;
    }

    const result = generateLocalSceneFromPrompt(text);
    playTone('magic', muted);
    setActiveThemeId(result.themeId);
    setLayers(result.layers);
    const firstUnlocked = result.layers.find((l) => !l.locked) || result.layers[0];
    if (firstUnlocked) setSelectedLayerId(firstUnlocked.id);
    setGeneratorError(null);
    setGeneratorStatus(result.summary);
    setSavedFeedback(null);
    markInteracted();
    speakPtBr(result.summary);
  };

  const serializeCurrentSvg = (): string | null => {
    if (!svgRef.current) return null;
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll('[data-studio-ui="true"]').forEach((el) => el.remove());
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '640');
    clone.setAttribute('height', '420');
    clone.setAttribute('viewBox', '0 0 640 420');
    return new XMLSerializer().serializeToString(clone);
  };

  const handleDownloadSvg = () => {
    setExportError(null);
    const svgString = serializeCurrentSvg();
    if (!svgString) {
      setExportError('Não foi possível preparar o arquivo SVG agora. Tente novamente.');
      return;
    }
    try {
      playTone('success', muted);
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chrome-kids-estudio-svg-${activeThemeId}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setExportError('Não foi possível baixar o arquivo SVG neste navegador.');
    }
  };

  const handleDownloadPng = () => {
    setExportError(null);
    const svgString = serializeCurrentSvg();
    if (!svgString) {
      setExportError('Não foi possível preparar a imagem PNG agora. Tente novamente.');
      return;
    }
    playTone('success', muted);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 840;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setExportError('Não foi possível criar o quadro PNG neste navegador.');
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `chrome-kids-estudio-svg-${activeThemeId}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch {
        setExportError('Erro ao converter o desenho para PNG. Tente baixar em formato SVG.');
      }
    };

    img.onerror = () => {
      setExportError('Não foi possível gerar o arquivo PNG neste navegador. Você pode baixar em SVG.');
    };

    img.src = dataUrl;
  };

  const handleReopenSavedCreation = () => {
    const latest = loadSavedNotebookEntry();
    if (!latest) {
      setExportError('Nenhuma criação salva encontrada no Caderno ainda.');
      return;
    }
    playTone('pop', muted);
    setExportError(null);
    setActiveThemeId(latest.themeId);
    setLayers(latest.layers.map((l) => ({ ...l })));
    setSelectedLayerId(latest.selectedLayerId);
    setInteractionCount((c) => Math.max(c, 1));
    setSavedFeedback(`Criação “${latest.title}” reaberta com todas as camadas, cores e textos salvos!`);
    speakPtBr(`Criação ${latest.title} reaberta do Caderno.`);
  };

  const handleFinishAndSave = () => {
    setExportError(null);
    if (interactionCount === 0) {
      playTone('hint', muted);
      setSavedFeedback('Mova, pinte ou reorganize pelo menos uma camada antes de salvar no caderno!');
      speakPtBr('Mova, pinte ou reorganize pelo menos uma camada antes de salvar no caderno.');
      return;
    }

    const themeInfo =
      STUDIO_THEME_LIBRARIES.find((t) => t.id === activeThemeId) || STUDIO_THEME_LIBRARIES[0];
    const notebookEntry: SavedSvgNotebookEntry = {
      themeId: activeThemeId,
      layers: layers.map((l) => ({ ...l })),
      selectedLayerId,
      title: themeInfo.title,
      savedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    try {
      window.localStorage.setItem(SVG_NOTEBOOK_STORAGE_KEY, JSON.stringify(notebookEntry));
      setSavedNotebook(notebookEntry);
    } catch {
      setExportError('Não foi possível gravar a cópia editável no armazenamento local.');
    }

    let missionUnlockedMsg =
      'Obra salva no Caderno! Use “Reabrir criação” quando quiser continuar editando, ou baixe em PNG ou SVG.';
    if (waterMissionStatus?.ready && !completedCreativeIds.includes('creative-svg-ciclo')) {
      onCompleteCreativeMission('creative-svg-ciclo');
      missionUnlockedMsg =
        'Missão concluída: Ciclo da Água em Camadas! Obra editável salva no Caderno.';
    } else if (robotMissionStatus?.ready && !completedCreativeIds.includes('creative-svg-robo')) {
      onCompleteCreativeMission('creative-svg-robo');
      missionUnlockedMsg =
        'Missão concluída: Camadas do Robô Explorador na ordem correta! Obra editável salva no Caderno.';
    } else {
      playTone('victory', muted);
      onTriggerConfetti?.('Obra salva no Caderno!', missionUnlockedMsg);
    }

    setSavedFeedback(missionUnlockedMsg);
    speakPtBr(missionUnlockedMsg);
  };

  const currentTheme =
    STUDIO_THEME_LIBRARIES.find((t) => t.id === activeThemeId) || STUDIO_THEME_LIBRARIES[0];

  return (
    <div className="max-w-[1380px] mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* Cabeçalho do Estúdio SVG */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-indigo-700">
              Estúdio SVG · Motor Vetorial Local 100% Gratuito e Offline
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Estúdio de Camadas SVG Editáveis
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => speakPtBr(currentTheme.speechHint)}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 text-xs font-bold hover:bg-blue-100 transition-colors"
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>Ouvir instrução</span>
          </button>

          {savedNotebook && (
            <button
              type="button"
              onClick={handleReopenSavedCreation}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-300 bg-indigo-50 text-indigo-900 text-xs font-bold hover:bg-indigo-100"
            >
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>Reabrir criação</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            <span>Baixar SVG</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Baixar PNG</span>
          </button>

          <button
            type="button"
            onClick={handleFinishAndSave}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700 transition-colors shadow-xs"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Concluir e Salvar no Caderno</span>
          </button>
        </div>
      </div>

      {exportError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-900 flex items-center gap-2"
        >
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{exportError}</span>
        </div>
      )}

      {/* Banners de Missão Ativa */}
      {waterMissionStatus && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-950">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="font-bold">Missão Ciências (Estúdio SVG):</strong>
            <span>Monte o Ciclo da Água colocando as nuvens acima do rio e pinte o Sol de amarelo.</span>
          </div>
          <div className="flex items-center gap-3 font-semibold">
            <span className={waterMissionStatus.cloudsAboveRiver ? 'text-emerald-700' : 'text-slate-600'}>
              {waterMissionStatus.cloudsAboveRiver ? '✓ Nuvens acima do rio' : '○ Arraste as Nuvens para cima'}
            </span>
            <span className={waterMissionStatus.sunIsYellow ? 'text-emerald-700' : 'text-slate-600'}>
              {waterMissionStatus.sunIsYellow ? '✓ Sol amarelo' : '○ Pinte o Sol de amarelo'}
            </span>
          </div>
        </div>
      )}

      {robotMissionStatus && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-950">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="font-bold">Missão Pensamento Computacional:</strong>
            <span>Ordene as camadas do Robô Explorador de baixo para cima: Corpo, depois Cabeça, depois Braços na frente.</span>
          </div>
          <span className={`font-bold ${robotMissionStatus.ready ? 'text-emerald-700' : 'text-indigo-800'}`}>
            {robotMissionStatus.ready
              ? '✓ Ordem correta! Clique em Concluir e Salvar'
              : 'Use ↑ Trazer frente / ↓ Enviar trás no painel direito'}
          </span>
        </div>
      )}

      {savedFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-950 flex items-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>{savedFeedback}</span>
        </div>
      )}

      {/* Layout de 3 Colunas otimizado para Chromebook */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* A) BARRA LATERAL ESQUERDA: Gerador Local + 4 Bibliotecas Temáticas */}
        <aside className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerateLocalScene();
            }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-indigo-600" />
                <span>Gerador Local de Cenas</span>
              </h2>
              <button
                type="button"
                aria-label="Ouvir dica do gerador local"
                onClick={() =>
                  speakPtBr('Digite um tema ou palavra-chave como sistema solar, chuva, robô ou borboleta para montar as camadas instantaneamente.')
                }
                className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-700"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ex.: Saturno e foguete, borboleta..."
                aria-label="Buscar ou gerar cena vetorial por palavra-chave"
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-300 bg-slate-50 text-xs text-slate-900 focus:bg-white focus:border-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Montar Camadas Agora</span>
            </button>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {SAFE_SVG_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setPromptInput(s);
                    handleGenerateLocalScene(s);
                  }}
                  className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-800 text-slate-700 font-medium transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            {generatorStatus && (
              <p role="status" className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
                {generatorStatus}
              </p>
            )}

            {generatorError && (
              <div
                role="alert"
                className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2"
              >
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{generatorError}</span>
              </div>
            )}
          </form>

          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-slate-900">
              4 Bibliotecas Temáticas (Offline)
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {STUDIO_THEME_LIBRARIES.map((theme) => {
                const active = activeThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleLoadTheme(theme.id)}
                    className={`min-h-[56px] text-left rounded-xl border p-2.5 transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-100'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold">{theme.title}</span>
                      <span className="text-[10px] font-semibold text-indigo-700">{theme.themeTag}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{theme.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* B) ÁREA CENTRAL: Canvas Interativo de Montagem */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={showGrid}
                onClick={() => {
                  playTone('click', muted);
                  setShowGrid((v) => !v);
                }}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  showGrid
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Grid className="w-4 h-4" />
                <span>Grade de Apoio</span>
              </button>

              <button
                type="button"
                aria-pressed={showGuides}
                onClick={() => {
                  playTone('click', muted);
                  setShowGuides((v) => !v);
                }}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  showGuides
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Silhuetas Guia</span>
              </button>
            </div>

            {selectedLayer && !selectedLayer.isBackground && !selectedLayer.locked && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Diminuir tamanho da camada ${selectedLayer.name}`}
                  onClick={() => {
                    playTone('click', muted);
                    updateLayer(selectedLayer.id, (l) => ({
                      ...l,
                      scale: Math.max(0.5, Number((l.scale - 0.1).toFixed(2))),
                    }));
                  }}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Aumentar tamanho da camada ${selectedLayer.name}`}
                  onClick={() => {
                    playTone('click', muted);
                    updateLayer(selectedLayer.id, (l) => ({
                      ...l,
                      scale: Math.min(1.8, Number((l.scale + 0.1).toFixed(2))),
                    }));
                  }}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Girar camada ${selectedLayer.name} para a esquerda`}
                  onClick={() => {
                    playTone('click', muted);
                    updateLayer(selectedLayer.id, (l) => ({ ...l, rotation: l.rotation - 15 }));
                  }}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Girar camada ${selectedLayer.name} para a direita`}
                  onClick={() => {
                    playTone('click', muted);
                    updateLayer(selectedLayer.id, (l) => ({ ...l, rotation: l.rotation + 15 }));
                  }}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Quadro SVG Interativo */}
          <div className="rounded-xl border-2 border-slate-200 bg-slate-100 overflow-hidden touch-none select-none">
            <svg
              ref={svgRef}
              viewBox="0 0 640 420"
              role="img"
              aria-label={`Quadro interativo de camadas SVG: ${currentTheme.title}`}
              onPointerMove={handlePointerMoveCanvas}
              onPointerUp={handlePointerUpCanvas}
              onPointerCancel={handlePointerUpCanvas}
              className="w-full h-auto block max-h-[440px]"
            >
              {layers.map((layer) => {
                if (!layer.visible) return null;
                const isSelected = selectedLayer?.id === layer.id;

                return (
                  <g
                    key={layer.id}
                    transform={`translate(${layer.x}, ${layer.y}) rotate(${layer.rotation}) scale(${layer.scale})`}
                    onPointerDown={(e) => handlePointerDownLayer(e, layer)}
                    style={{
                      cursor: layer.locked || layer.isBackground ? 'default' : 'grab',
                    }}
                  >
                    {renderStudioShape(layer)}

                    {isSelected && !layer.isBackground && (
                      <g data-studio-ui="true" pointerEvents="none">
                        <rect
                          x={-layer.width / 2 - 6}
                          y={-layer.height / 2 - 6}
                          width={layer.width + 12}
                          height={layer.height + 12}
                          rx={10}
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth={2.5}
                          strokeDasharray="6 4"
                        />
                        {[
                          [-layer.width / 2 - 6, -layer.height / 2 - 6],
                          [layer.width / 2 + 6, -layer.height / 2 - 6],
                          [-layer.width / 2 - 6, layer.height / 2 + 6],
                          [layer.width / 2 + 6, layer.height / 2 + 6],
                        ].map(([cx, cy]) => (
                          <circle
                            key={`${cx}-${cy}`}
                            cx={cx}
                            cy={cy}
                            r={6}
                            fill="#ffffff"
                            stroke="#2563eb"
                            strokeWidth={2.5}
                          />
                        ))}
                      </g>
                    )}
                  </g>
                );
              })}

              {showGuides &&
                layers
                  .filter((l) => !l.isBackground && l.guideX !== undefined && l.guideY !== undefined)
                  .map((l) => (
                    <g
                      key={`guide-${l.id}`}
                      data-studio-ui="true"
                      pointerEvents="none"
                      transform={`translate(${l.guideX}, ${l.guideY})`}
                    >
                      <rect
                        x={-l.width / 2}
                        y={-l.height / 2}
                        width={l.width}
                        height={l.height}
                        rx={14}
                        fill="none"
                        stroke="#0f766e"
                        strokeOpacity={0.4}
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                    </g>
                  ))}

              {showGrid && (
                <g data-studio-ui="true" pointerEvents="none" opacity={0.22}>
                  {[80, 160, 240, 320, 400, 480, 560].map((gx) => (
                    <line key={`gx-${gx}`} x1={gx} y1={0} x2={gx} y2={420} stroke="#334155" strokeWidth={1} />
                  ))}
                  {[70, 140, 210, 280, 350].map((gy) => (
                    <line key={`gy-${gy}`} x1={0} y1={gy} x2={640} y2={gy} stroke="#334155" strokeWidth={1} />
                  ))}
                </g>
              )}
            </svg>
          </div>

          {/* Controles de movimento e seletor de modelo (ex.: 3 cabeças / 3 troncos) */}
          {selectedLayer && !selectedLayer.isBackground && !selectedLayer.locked && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
                <span>
                  Camada ativa: <strong className="text-slate-900">{selectedLayer.name}</strong>
                </span>
                <div className="flex items-center gap-1">
                  {[
                    { label: '←', dx: -20, dy: 0, aria: `Mover ${selectedLayer.name} para esquerda` },
                    { label: '↑', dx: 0, dy: -20, aria: `Mover ${selectedLayer.name} para cima` },
                    { label: '↓', dx: 0, dy: 20, aria: `Mover ${selectedLayer.name} para baixo` },
                    { label: '→', dx: 20, dy: 0, aria: `Mover ${selectedLayer.name} para direita` },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      aria-label={btn.aria}
                      onClick={() => {
                        playTone('click', muted);
                        updateLayer(selectedLayer.id, (l) => ({
                          ...l,
                          x: Math.max(20, Math.min(620, l.x + btn.dx)),
                          y: Math.max(20, Math.min(400, l.y + btn.dy)),
                        }));
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-300 bg-white hover:bg-blue-50 font-bold text-slate-800"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {selectedLayer.variantLabels && selectedLayer.variantLabels.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 bg-indigo-50/70 rounded-xl px-3 py-2 border border-indigo-200 text-xs">
                  <span className="font-bold text-indigo-950">Trocar modelo da peça:</span>
                  {selectedLayer.variantLabels.map((label, vIdx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        playTone('click', muted);
                        updateLayer(selectedLayer.id, (l) => ({ ...l, variant: vIdx }));
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded-lg font-semibold transition-colors ${
                        (selectedLayer.variant ?? 0) === vIdx
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white border border-indigo-200 text-indigo-900 hover:bg-indigo-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* C) PAINEL DIREITO: Inspetor de Camadas Editáveis */}
        <aside className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
          <div className="space-y-2">
            <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-indigo-600" />
              <span>Cores da Camada (12)</span>
            </h2>
            <div className="grid grid-cols-6 gap-1.5">
              {STUDIO_COLOR_PALETTE.map((swatch) => {
                const isSelectedColor =
                  selectedLayer?.color.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    disabled={!selectedLayer || selectedLayer.locked}
                    title={swatch.name}
                    aria-label={`Pintar camada de ${swatch.name}`}
                    onClick={() => {
                      if (!selectedLayer || selectedLayer.locked) return;
                      playTone('click', muted);
                      updateLayer(selectedLayer.id, (l) => ({ ...l, color: swatch.hex }));
                    }}
                    style={{ backgroundColor: swatch.hex }}
                    className={`min-h-[38px] min-w-[38px] rounded-xl border-2 transition-transform hover:scale-105 disabled:opacity-40 ${
                      isSelectedColor
                        ? 'border-slate-900 ring-2 ring-blue-500 scale-105'
                        : 'border-slate-300'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {selectedLayer && selectedLayer.labelText !== undefined && !selectedLayer.locked && (
            <div className="pt-3 border-t border-slate-200 space-y-1.5">
              <label htmlFor="studio-layer-text" className="text-xs font-bold text-slate-800 block">
                Texto da Camada (ao vivo)
              </label>
              <input
                id="studio-layer-text"
                type="text"
                maxLength={24}
                value={selectedLayer.labelText}
                onChange={(e) =>
                  updateLayer(selectedLayer.id, (l) => ({ ...l, labelText: e.target.value }))
                }
                className="w-full min-h-[40px] rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-900"
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Camadas ({layers.length})
              </h2>
              <span className="text-[11px] text-slate-500">Topo = na frente</span>
            </div>

            <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-0.5">
              {[...layers].reverse().map((layer, revIdx) => {
                const actualIdx = layers.length - 1 - revIdx;
                const active = selectedLayer?.id === layer.id;

                return (
                  <div
                    key={layer.id}
                    className={`rounded-xl border p-2 transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-slate-50/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        aria-label={`Selecionar camada ${layer.name}`}
                        aria-pressed={active}
                        onClick={() => {
                          playTone('click', muted);
                          setSelectedLayerId(layer.id);
                        }}
                        className="flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left"
                      >
                        <span
                          className="w-4 h-4 rounded-md border border-slate-400 shrink-0"
                          style={{ backgroundColor: layer.color }}
                        />
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {layer.name}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={layer.visible ? `Ocultar ${layer.name}` : `Mostrar ${layer.name}`}
                          onClick={() => {
                            playTone('click', muted);
                            updateLayer(layer.id, (l) => ({ ...l, visible: !l.visible }));
                          }}
                          className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center text-slate-700 hover:bg-slate-100"
                        >
                          {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                        </button>
                        <button
                          type="button"
                          aria-label={layer.locked ? `Destravar ${layer.name}` : `Travar ${layer.name}`}
                          onClick={() => {
                            playTone('click', muted);
                            updateLayer(layer.id, (l) => ({ ...l, locked: !l.locked }));
                          }}
                          className="min-h-[40px] min-w-[40px] rounded-lg border border-slate-200 bg-white inline-flex items-center justify-center text-slate-700 hover:bg-slate-100"
                        >
                          {layer.locked ? <Lock className="w-3.5 h-3.5 text-amber-700" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {!layer.isBackground && (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={actualIdx >= layers.length - 1}
                          aria-label={`Trazer ${layer.name} para frente`}
                          onClick={() => handleMoveOrder(layer.id, 'up')}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-35"
                        >
                          <ArrowUp className="w-3 h-3" />
                          <span>Trazer frente</span>
                        </button>
                        <button
                          type="button"
                          disabled={actualIdx <= 1}
                          aria-label={`Enviar ${layer.name} para trás`}
                          onClick={() => handleMoveOrder(layer.id, 'down')}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-35"
                        >
                          <ArrowDown className="w-3 h-3" />
                          <span>Enviar trás</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
