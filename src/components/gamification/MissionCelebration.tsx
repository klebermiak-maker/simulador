import React, { useEffect, useRef } from 'react';
import {
  Award,
  Boxes,
  Calculator,
  Compass,
  Droplets,
  Globe,
  Leaf,
  Mountain,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { MissionDefinition, SchoolYear } from '../../types/browser';
import { AvatarId, getStudentAvatar, renderAvatarIcon } from './avatars';

export interface YearCelebrationSummary {
  year: SchoolYear;
  totalStars: number;
  totalChallenges: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  tilt: number;
  tiltSpeed: number;
  shape: 'rect' | 'circle' | 'star' | 'ribbon' | 'diamond';
  opacity: number;
  gravity: number;
  drag: number;
  bornAt: number;
  lifeMs: number;
  glow?: boolean;
}

const CONFETTI_COLORS = [
  '#2563eb', // blue
  '#059669', // emerald
  '#f59e0b', // amber
  '#38bdf8', // sky
  '#f43f5e', // rose
  '#facc15', // gold
  '#a855f7', // violet
  '#ec4899', // pink
];

const GOLD_BURST_COLORS = ['#facc15', '#fde047', '#f59e0b', '#fb923c', '#ffffff', '#38bdf8'];

interface MissionCelebrationProps {
  mission: MissionDefinition | null;
  celebratedYear?: YearCelebrationSummary | null;
  avatarId: AvatarId;
  allMissionsCompleted: boolean;
  muted?: boolean;
  onReplayFestiveSound?: () => void;
  onDismiss: () => void;
}

export const MissionCelebration: React.FC<MissionCelebrationProps> = ({
  mission,
  celebratedYear = null,
  avatarId,
  allMissionsCompleted,
  muted = false,
  onReplayFestiveSound,
  onDismiss,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isGrandYearCelebration = Boolean(celebratedYear);
  const isActive = Boolean(mission || celebratedYear);

  // Auto-dismiss mais longo para a grande comemoração de conclusão do ano escolar
  useEffect(() => {
    if (!isActive) return;
    const timer = window.setTimeout(onDismiss, isGrandYearCelebration ? 8500 : 5500);
    return () => window.clearTimeout(timer);
  }, [isActive, isGrandYearCelebration, onDismiss]);

  // Animação física rica de confete e fogos estelares em Canvas 2D (60fps, respeita prefers-reduced-motion)
  useEffect(() => {
    if (!isActive) return;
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

    const particles: ConfettiParticle[] = [];
    const shapes: ConfettiParticle['shape'][] = ['ribbon', 'star', 'rect', 'diamond', 'circle'];
    const startTime = performance.now();

    const spawnSideCannons = (nowMs: number, perSide: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (const side of ['left', 'right'] as const) {
        const originX = side === 'left' ? 18 : w - 18;
        const originY = h * 0.78;
        const baseAngle = side === 'left' ? -Math.PI * 0.34 : -Math.PI * 0.66;

        for (let i = 0; i < perSide; i++) {
          const spread = (Math.random() - 0.5) * 0.62;
          const speed = 10 + Math.random() * 13;
          particles.push({
            x: originX,
            y: originY,
            vx: Math.cos(baseAngle + spread) * speed,
            vy: Math.sin(baseAngle + spread) * speed - 2,
            size: 7 + Math.random() * 7,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.24,
            tilt: Math.random() * Math.PI * 2,
            tiltSpeed: 0.08 + Math.random() * 0.14,
            shape: shapes[i % shapes.length],
            opacity: 1,
            gravity: 0.23,
            drag: 0.986,
            bornAt: nowMs,
            lifeMs: 4200,
            glow: i % 4 === 0,
          });
        }
      }
    };

    const spawnRadialFirework = (
      cx: number,
      cy: number,
      nowMs: number,
      count: number,
      palette: string[]
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const speed = 3.5 + Math.random() * 9.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 6 + Math.random() * 7,
          color: palette[i % palette.length],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.28,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.1 + Math.random() * 0.15,
          shape: i % 2 === 0 ? 'star' : i % 3 === 0 ? 'diamond' : 'ribbon',
          opacity: 1,
          gravity: 0.16,
          drag: 0.978,
          bornAt: nowMs,
          lifeMs: 3600,
          glow: true,
        });
      }
    };

    const spawnFestiveRain = (nowMs: number, count: number) => {
      const w = window.innerWidth;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: -15 - Math.random() * 140,
          vx: (Math.random() - 0.5) * 2.4,
          vy: 2.2 + Math.random() * 3.8,
          size: 7 + Math.random() * 7,
          color:
            i % 3 === 0
              ? GOLD_BURST_COLORS[i % GOLD_BURST_COLORS.length]
              : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.18,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.08 + Math.random() * 0.14,
          shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'ribbon' : 'rect',
          opacity: 1,
          gravity: 0.06,
          drag: 0.995,
          bornAt: nowMs,
          lifeMs: 4400,
          glow: i % 3 === 0,
        });
      }
    };

    // Onda 1 inicial
    if (isGrandYearCelebration || allMissionsCompleted) {
      spawnSideCannons(startTime, 75);
      spawnRadialFirework(
        window.innerWidth * 0.5,
        window.innerHeight * 0.28,
        startTime,
        52,
        GOLD_BURST_COLORS
      );
    } else {
      const w = window.innerWidth;
      const h = window.innerHeight;
      for (let i = 0; i < 95; i++) {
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
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.1,
          shape: shapes[i % shapes.length],
          opacity: 1,
          gravity: 0.24,
          drag: 0.992,
          bornAt: startTime,
          lifeMs: 3600,
        });
      }
    }

    let wave2Fired = false;
    let wave3Fired = false;
    let rafId = 0;

    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerAngle = outerAngle + Math.PI / 5;
        const ox = cx + Math.cos(outerAngle) * r;
        const oy = cy + Math.sin(outerAngle) * r;
        const ix = cx + Math.cos(innerAngle) * (r * 0.46);
        const iy = cy + Math.sin(innerAngle) * (r * 0.46);
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;

      // Ondas extras coreografadas ao completar todas as estrelas de um ano escolar
      if (isGrandYearCelebration || allMissionsCompleted) {
        if (!wave2Fired && elapsed >= 780) {
          wave2Fired = true;
          spawnRadialFirework(
            window.innerWidth * 0.24,
            window.innerHeight * 0.3,
            now,
            50,
            CONFETTI_COLORS
          );
          spawnRadialFirework(
            window.innerWidth * 0.76,
            window.innerHeight * 0.3,
            now,
            50,
            GOLD_BURST_COLORS
          );
        }
        if (!wave3Fired && elapsed >= 1650) {
          wave3Fired = true;
          spawnFestiveRain(now, 95);
        }
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let alive = 0;
      for (const p of particles) {
        const age = now - p.bornAt;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.tilt += p.tiltSpeed;
        p.x += p.vx + Math.sin(p.tilt) * 0.65;
        p.y += p.vy;
        p.rotation += p.vr;

        if (age > p.lifeMs * 0.62) {
          p.opacity = Math.max(0, 1 - (age - p.lifeMs * 0.62) / (p.lifeMs * 0.38));
        }

        if (p.opacity > 0.02 && p.y < window.innerHeight + 40) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;

          if (p.glow) {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
          }

          const flutterScaleY = Math.max(0.25, Math.abs(Math.cos(p.tilt)));

          if (p.shape === 'ribbon') {
            ctx.scale(1, flutterScaleY);
            ctx.fillRect(-p.size * 0.75, -p.size * 0.24, p.size * 1.5, p.size * 0.48);
          } else if (p.shape === 'rect') {
            ctx.scale(1, flutterScaleY);
            ctx.fillRect(-p.size * 0.5, -p.size * 0.32, p.size, p.size * 0.64);
          } else if (p.shape === 'diamond') {
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.65);
            ctx.lineTo(p.size * 0.48, 0);
            ctx.lineTo(0, p.size * 0.65);
            ctx.lineTo(-p.size * 0.48, 0);
            ctx.closePath();
            ctx.fill();
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            drawStar(0, 0, p.size * 0.72);
          }
          ctx.restore();
        }
      }

      const maxDuration = isGrandYearCelebration || allMissionsCompleted ? 7200 : 4200;
      if ((alive > 0 || !wave3Fired) && elapsed < maxDuration) {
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
  }, [isActive, isGrandYearCelebration, allMissionsCompleted]);

  if (!isActive) return null;

  const avatar = getStudentAvatar(avatarId);

  const renderBadgeIcon = () => {
    if (isGrandYearCelebration || allMissionsCompleted) {
      return <Trophy className="w-8 h-8 text-amber-600" />;
    }
    if (mission?.badgeIcon === 'planet') return <Compass className="w-7 h-7 text-blue-700" />;
    if (mission?.badgeIcon === 'droplet') return <Droplets className="w-7 h-7 text-sky-600" />;
    if (mission?.badgeIcon === 'shield') return <ShieldCheck className="w-7 h-7 text-emerald-700" />;
    if (mission?.badgeIcon === 'mountain') return <Mountain className="w-7 h-7 text-orange-700" />;
    if (mission?.badgeIcon === 'globe') return <Globe className="w-7 h-7 text-sky-700" />;
    if (mission?.badgeIcon === 'shapes') return <Boxes className="w-7 h-7 text-indigo-700" />;
    if (mission?.badgeIcon === 'calculator') return <Calculator className="w-7 h-7 text-violet-700" />;
    return <Leaf className="w-7 h-7 text-emerald-600" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
      role="status"
      aria-live="polite"
    >
      {/* Camada Canvas de Confetes e Fogos Estelares */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none"
      />

      {/* Cartão de Celebração */}
      <div
        className={`pointer-events-auto relative z-10 w-full rounded-2xl bg-white border-2 shadow-2xl p-5 sm:p-6 text-center animate-[celebrationPop_280ms_cubic-bezier(0.16,1,0.3,1)_both] ${
          isGrandYearCelebration
            ? 'max-w-md border-amber-400 ring-4 ring-amber-300/40'
            : 'max-w-sm border-amber-300'
        }`}
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar celebração"
          className="absolute top-3 right-3 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="w-4 h-4" />
        </button>

        {isGrandYearCelebration && celebratedYear ? (
          <>
            <div className="flex items-center justify-center gap-1.5 text-amber-500 mb-2">
              <Star className="w-5 h-5 fill-amber-400 animate-bounce" />
              <Star className="w-6 h-6 fill-amber-400 animate-pulse" />
              <Star className="w-5 h-5 fill-amber-400 animate-bounce" />
            </div>

            <div className="flex items-center justify-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center ${avatar.bgClass} ${avatar.borderClass} ${avatar.textClass}`}
              >
                {renderAvatarIcon(avatarId, 'w-6 h-6')}
              </div>
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center shadow-sm">
                <Trophy className="w-8 h-8 text-amber-600" />
              </div>
            </div>

            <p className="mt-3 text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Todas as estrelas do {celebratedYear.year}º ano desbloqueadas!</span>
            </p>

            <h3 className="mt-1 font-display text-2xl font-bold text-slate-900 leading-tight">
              Você concluiu os desafios do {celebratedYear.year}º ano!
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Parabéns! Você completou todos os{' '}
              <strong>
                {celebratedYear.totalChallenges} de {celebratedYear.totalChallenges} desafios
              </strong>{' '}
              e conquistou o troféu completo do {celebratedYear.year}º ano.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 text-base font-bold text-amber-900 font-mono tabular-nums">
              <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
              <span>
                {celebratedYear.totalStars} de {celebratedYear.totalStars} estrelas
              </span>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-center gap-2.5">
              {onReplayFestiveSound && !muted && (
                <button
                  type="button"
                  onClick={onReplayFestiveSound}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs sm:text-sm font-bold hover:bg-amber-100 transition-colors"
                >
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>Tocar som festivo</span>
                </button>
              )}

              <button
                type="button"
                onClick={onDismiss}
                className="w-full flex-1 min-h-[44px] rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
              >
                Continuar Explorando
              </button>
            </div>
          </>
        ) : (
          mission && (
            <>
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
                Parabéns, <strong>{avatar.name}</strong>! Você completou{' '}
                {mission.title.toLowerCase()}.
              </p>

              {mission.starsReward > 0 && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm font-bold text-amber-900 font-mono tabular-nums">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <span>+{mission.starsReward} estrelas</span>
                </div>
              )}

              <button
                type="button"
                onClick={onDismiss}
                className="mt-4 w-full min-h-[44px] rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
              >
                Continuar Explorando
              </button>
            </>
          )
        )}
      </div>
    </div>
  );
};
