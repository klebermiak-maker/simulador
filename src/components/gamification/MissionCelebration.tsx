import React, { useEffect, useRef } from 'react';
import { Award, Boxes, Calculator, Compass, Droplets, Globe, Leaf, Mountain, ShieldCheck, Star, Trophy, X } from 'lucide-react';
import { MissionDefinition } from '../../types/browser';
import { AvatarId, getStudentAvatar, renderAvatarIcon } from './avatars';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  shape: 'rect' | 'circle' | 'star';
  opacity: number;
}

const CONFETTI_COLORS = [
  '#2563eb', // blue
  '#059669', // emerald
  '#f59e0b', // amber
  '#0284c7', // sky
  '#e11d48', // rose
  '#facc15', // gold
];

interface MissionCelebrationProps {
  mission: MissionDefinition | null;
  avatarId: AvatarId;
  allMissionsCompleted: boolean;
  onDismiss: () => void;
}

export const MissionCelebration: React.FC<MissionCelebrationProps> = ({
  mission,
  avatarId,
  allMissionsCompleted,
  onDismiss,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-dismiss após 5.5 segundos (aluno também pode fechar antes)
  useEffect(() => {
    if (!mission) return;
    const timer = window.setTimeout(onDismiss, 5500);
    return () => window.clearTimeout(timer);
  }, [mission, onDismiss]);

  // Animação física de confete em Canvas 2D (leve, 60fps e respeita prefers-reduced-motion)
  useEffect(() => {
    if (!mission) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = allMissionsCompleted ? 120 : 85;
    const particles: ConfettiParticle[] = [];

    for (let i = 0; i < count; i++) {
      // Dispara confetes de dois pontos superiores laterais + centro
      const originX = i % 3 === 0 ? w * 0.5 : i % 3 === 1 ? w * 0.25 : w * 0.75;
      const originY = h * 0.34;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 10;

      particles.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        shape: i % 5 === 0 ? 'star' : i % 3 === 0 ? 'circle' : 'rect',
        opacity: 1,
      });
    }

    let rafId = 0;
    const startTime = performance.now();

    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerAngle = outerAngle + Math.PI / 5;
        const ox = cx + Math.cos(outerAngle) * r;
        const oy = cy + Math.sin(outerAngle) * r;
        const ix = cx + Math.cos(innerAngle) * (r * 0.45);
        const iy = cy + Math.sin(innerAngle) * (r * 0.45);
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let alive = 0;
      for (const p of particles) {
        p.vy += 0.24; // gravidade suave
        p.vx *= 0.992; // resistência do ar
        p.x += p.vx + Math.sin(elapsed * 0.005 + p.rotation) * 0.45;
        p.y += p.vy;
        p.rotation += p.vr;

        if (elapsed > 2200) {
          p.opacity = Math.max(0, p.opacity - 0.025);
        }

        if (p.opacity > 0.02 && p.y < window.innerHeight + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.shape === 'rect') {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            drawStar(0, 0, p.size * 0.65);
          }
          ctx.restore();
        }
      }

      if (alive > 0 && elapsed < 4200) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mission, allMissionsCompleted]);

  if (!mission) return null;

  const avatar = getStudentAvatar(avatarId);

  const renderBadgeIcon = () => {
    if (allMissionsCompleted) return <Trophy className="w-7 h-7 text-amber-600" />;
    if (mission.badgeIcon === 'planet') return <Compass className="w-7 h-7 text-blue-700" />;
    if (mission.badgeIcon === 'droplet') return <Droplets className="w-7 h-7 text-sky-600" />;
    if (mission.badgeIcon === 'shield') return <ShieldCheck className="w-7 h-7 text-emerald-700" />;
    if (mission.badgeIcon === 'mountain') return <Mountain className="w-7 h-7 text-orange-700" />;
    if (mission.badgeIcon === 'globe') return <Globe className="w-7 h-7 text-sky-700" />;
    if (mission.badgeIcon === 'shapes') return <Boxes className="w-7 h-7 text-indigo-700" />;
    if (mission.badgeIcon === 'calculator') return <Calculator className="w-7 h-7 text-violet-700" />;
    return <Leaf className="w-7 h-7 text-emerald-600" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
      role="status"
      aria-live="polite"
    >
      {/* Camada Canvas de Confetes */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none"
      />

      {/* Cartão de Celebração (solid surface, zero backdrop-filter sobre WebGL) */}
      <div className="pointer-events-auto relative z-10 w-full max-w-sm rounded-2xl bg-white border-2 border-amber-300 shadow-2xl p-5 sm:p-6 text-center animate-[celebrationPop_280ms_cubic-bezier(0.16,1,0.3,1)_both]">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar celebração"
          className="absolute top-3 right-3 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center ${avatar.bgClass} ${avatar.borderClass} ${avatar.textClass}`}
          >
            {renderAvatarIcon(avatarId, 'w-6 h-6')}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center shadow-xs">
            {renderBadgeIcon()}
          </div>
        </div>

        <p className="mt-3 text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
          <Award className="w-4 h-4 shrink-0" />
          <span>
            {allMissionsCompleted
              ? 'Jornada Completa · Troféu Guardião!'
              : 'Missão Concluída com Sucesso!'}
          </span>
        </p>

        <h3 className="mt-1 font-display text-xl font-bold text-slate-900 leading-tight">
          Medalha {mission.badgeName}
        </h3>

        <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          Parabéns, <strong>{avatar.name}</strong>! Você completou {mission.title.toLowerCase()}.
        </p>

        <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm font-bold text-amber-900 font-mono tabular-nums">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>+{mission.starsReward} estrelas</span>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-4 w-full min-h-[44px] rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          Continuar Explorando
        </button>
      </div>
    </div>
  );
};
