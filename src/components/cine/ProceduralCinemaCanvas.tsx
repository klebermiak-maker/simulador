import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  CineActionId,
  CineCharacterId,
  CineScenarioId,
  ParsedCineScene,
} from './cinePromptParser';
import { playTone } from '../../utils/soundEffects';

export type VideoAspectRatio = '16:9' | '9:16';

interface ProceduralCinemaCanvasProps {
  scene: ParsedCineScene;
  aspectRatio: VideoAspectRatio;
  playVersion: number;
  muted: boolean;
}

const DURATION_SECONDS = 10;

// --- FUNÇÕES DE DESENHO DOS CENÁRIOS (60FPS PROCEDURAL) ---

function drawSpaceBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#070b24');
  sky.addColorStop(0.55, '#131d47');
  sky.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Nebulosa suave
  const neb = ctx.createRadialGradient(w * 0.25, h * 0.3, 10, w * 0.25, h * 0.3, w * 0.42);
  neb.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
  neb.addColorStop(0.6, 'rgba(236, 72, 153, 0.12)');
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, w, h);

  // Estrelas cintilantes
  for (let i = 0; i < 65; i++) {
    const sx = ((i * 137.5) % 100) / 100 * w;
    const sy = ((i * 73.1) % 100) / 100 * h;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i));
    const r = (i % 3 === 0 ? 2.6 : 1.5) * (0.7 + twinkle * 0.4);
    ctx.fillStyle = i % 5 === 0 ? `rgba(254, 240, 138, ${twinkle})` : `rgba(255, 255, 255, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Planeta Terra ao fundo (esquerda inferior)
  const earthX = w * 0.18;
  const earthY = h * 0.78;
  const earthR = Math.min(w, h) * 0.16;
  ctx.save();
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
  ctx.fillStyle = '#2563eb';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(earthX - earthR * 0.25 + Math.sin(t * 0.4) * 6, earthY - earthR * 0.1, earthR * 0.45, earthR * 0.3, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(earthX + earthR * 0.35 + Math.sin(t * 0.4) * 6, earthY + earthR * 0.25, earthR * 0.4, earthR * 0.25, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Planeta Saturno (direita superior)
  const satX = w * 0.81;
  const satY = h * 0.26;
  const satR = Math.min(w, h) * 0.085;
  ctx.save();
  ctx.translate(satX, satY);
  ctx.rotate(-0.22);
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = Math.max(4, satR * 0.22);
  ctx.beginPath();
  ctx.ellipse(0, 0, satR * 2.0, satR * 0.48, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, satR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Estrela cadente periódica
  const meteorPhase = (t * 0.45) % 1;
  if (meteorPhase < 0.35) {
    const p = meteorPhase / 0.35;
    const mx = w * (0.88 - p * 0.55);
    const my = h * (0.1 + p * 0.32);
    const grad = ctx.createLinearGradient(mx, my, mx + 60, my - 35);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + 60, my - 35);
    ctx.stroke();
  }
}

function drawForestBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sol radiante
  const sunX = w * 0.84;
  const sunY = h * 0.18;
  const sunR = Math.min(w, h) * 0.085;
  ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * (1.45 + Math.sin(t * 3) * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Nuvens passando suavemente
  const drawCloud = (cx: number, cy: number, scale: number) => {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(cx, cy, 22 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 22 * scale, cy - 8 * scale, 26 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 46 * scale, cy, 20 * scale, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(((w * 0.15 + t * 24) % (w + 140)) - 70, h * 0.18, 1);
  drawCloud(((w * 0.58 + t * 16) % (w + 140)) - 70, h * 0.25, 0.85);

  // Colinas distantes
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.28, h * 0.55, w * 0.55, h * 0.7);
  ctx.quadraticCurveTo(w * 0.8, h * 0.58, w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Gramado da frente
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, h * 0.74, w, h * 0.26);

  // Árvores balançando com a brisa
  const trees = [
    { x: w * 0.12, y: h * 0.76, s: 1.05 },
    { x: w * 0.26, y: h * 0.74, s: 0.82 },
    { x: w * 0.77, y: h * 0.75, s: 0.95 },
    { x: w * 0.9, y: h * 0.78, s: 1.1 },
  ];
  for (let i = 0; i < trees.length; i++) {
    const tr = trees[i];
    const sway = Math.sin(t * 2 + i) * 4;
    ctx.fillStyle = '#92400e';
    ctx.fillRect(tr.x - 10 * tr.s, tr.y - 68 * tr.s, 20 * tr.s, 72 * tr.s);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(tr.x + sway, tr.y - 84 * tr.s, 36 * tr.s, 0, Math.PI * 2);
    ctx.arc(tr.x - 24 * tr.s + sway, tr.y - 66 * tr.s, 26 * tr.s, 0, Math.PI * 2);
    ctx.arc(tr.x + 24 * tr.s + sway, tr.y - 66 * tr.s, 26 * tr.s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Florzinhas no chão
  const flowerColors = ['#ec4899', '#facc15', '#f97316', '#a855f7'];
  for (let i = 0; i < 8; i++) {
    const fx = w * (0.08 + i * 0.12);
    const fy = h * (0.84 + (i % 2) * 0.06);
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOceanBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const water = ctx.createLinearGradient(0, 0, 0, h);
  water.addColorStop(0, '#0ea5e9');
  water.addColorStop(0.5, '#0284c7');
  water.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, w, h);

  // Raios de luz solar atravessando a água
  for (let i = 0; i < 4; i++) {
    const rx = w * (0.18 + i * 0.22) + Math.sin(t + i) * 14;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
    ctx.beginPath();
    ctx.moveTo(rx - 18, 0);
    ctx.lineTo(rx + 26, 0);
    ctx.lineTo(rx + 90, h);
    ctx.lineTo(rx - 30, h);
    ctx.closePath();
    ctx.fill();
  }

  // Areia do fundo do mar
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.84);
  ctx.quadraticCurveTo(w * 0.35, h * 0.78, w * 0.65, h * 0.85);
  ctx.quadraticCurveTo(w * 0.85, h * 0.89, w, h * 0.82);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Algas marinhas balançando
  const kelpPositions = [0.09, 0.15, 0.22, 0.82, 0.89, 0.94];
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let i = 0; i < kelpPositions.length; i++) {
    const kx = w * kelpPositions[i];
    const kh = h * (0.22 + (i % 3) * 0.05);
    const wave = Math.sin(t * 2.5 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(kx, h * 0.88);
    ctx.quadraticCurveTo(kx + wave, h * 0.88 - kh * 0.5, kx - wave * 0.7, h * 0.88 - kh);
    ctx.stroke();
  }

  // Corais coloridos
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(w * 0.32, h * 0.86, 18, Math.PI, 0);
  ctx.arc(w * 0.35, h * 0.84, 14, Math.PI, 0);
  ctx.fill();

  // Bolhas subindo continuamente
  for (let i = 0; i < 18; i++) {
    const bx = ((i * 91) % 100) / 100 * w + Math.sin(t * 2 + i) * 8;
    const by = h - (((t * (38 + (i % 4) * 12) + i * 57) % (h + 40)));
    const br = 3 + (i % 4) * 2.2;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCityBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#1e3a8a');
  sky.addColorStop(0.55, '#3b82f6');
  sky.addColorStop(1, '#fdba74');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Lua crescente e estrelas
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.18, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(w * 0.85 + 9, h * 0.18 - 4, 19, 0, Math.PI * 2);
  ctx.fill();

  // Prédios da cidade com janelas iluminadas
  const buildings = [
    { x: 0.02, bw: 0.12, bh: 0.38, col: '#334155' },
    { x: 0.15, bw: 0.14, bh: 0.48, col: '#1e293b' },
    { x: 0.31, bw: 0.11, bh: 0.32, col: '#475569' },
    { x: 0.44, bw: 0.15, bh: 0.52, col: '#1e293b' },
    { x: 0.61, bw: 0.12, bh: 0.4, col: '#334155' },
    { x: 0.75, bw: 0.13, bh: 0.46, col: '#0f172a' },
    { x: 0.89, bw: 0.11, bh: 0.34, col: '#334155' },
  ];
  const groundY = h * 0.76;
  for (let b = 0; b < buildings.length; b++) {
    const bd = buildings[b];
    const bx = w * bd.x;
    const bw = w * bd.bw;
    const bh = h * bd.bh;
    ctx.fillStyle = bd.col;
    ctx.fillRect(bx, groundY - bh, bw, bh);

    // Janelas
    const cols = 3;
    const rows = Math.max(3, Math.floor(bh / 26));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = (r + c + b + Math.floor(t * 0.7)) % 3 !== 0;
        ctx.fillStyle = lit ? '#fde047' : '#475569';
        const wx = bx + (bw / (cols + 1)) * (c + 1) - 5;
        const wy = groundY - bh + 14 + r * 22;
        if (wy < groundY - 12) {
          ctx.fillRect(wx, wy, 10, 12);
        }
      }
    }
  }

  // Calçada e avenida
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, groundY, w, h * 0.05);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, groundY + h * 0.05, w, h * 0.19);

  // Faixas tracejadas em movimento
  ctx.fillStyle = '#facc15';
  const dashOffset = (t * 95) % 64;
  for (let x = -64; x < w + 64; x += 64) {
    ctx.fillRect(x - dashOffset, groundY + h * 0.13, 34, 6);
  }
}

function drawLabBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  // Parede tecnológica de laboratório escolar
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, w, h);

  // Grade suave de projeto científico
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h * 0.75);
    ctx.stroke();
  }
  for (let y = 0; y < h * 0.75; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Quadro / tela digital no fundo
  const boardW = w * 0.44;
  const boardH = h * 0.28;
  const boardX = w * 0.28;
  const boardY = h * 0.1;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(boardX, boardY, boardW, boardH, 12);
  ctx.fill();
  ctx.stroke();

  // Onda senoidal animada no monitor do laboratório
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let px = 14; px < boardW - 14; px += 4) {
    const py = boardY + boardH * 0.5 + Math.sin(px * 0.06 + t * 5) * (boardH * 0.24);
    if (px === 14) ctx.moveTo(boardX + px, py);
    else ctx.lineTo(boardX + px, py);
  }
  ctx.stroke();

  // Bancada do laboratório
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, h * 0.74, w, h * 0.05);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, h * 0.79, w, h * 0.21);

  // Frascos borbulhantes na bancada
  const drawFlask = (fx: number, fy: number, liquidColor: string, phase: number) => {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(fx - 8, fy - 42);
    ctx.lineTo(fx + 8, fy - 42);
    ctx.lineTo(fx + 22, fy);
    ctx.lineTo(fx - 22, fy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = liquidColor;
    ctx.beginPath();
    ctx.moveTo(fx - 14, fy - 18);
    ctx.lineTo(fx + 14, fy - 18);
    ctx.lineTo(fx + 20, fy - 2);
    ctx.lineTo(fx - 20, fy - 2);
    ctx.closePath();
    ctx.fill();

    // Bolhinhas saindo do frasco
    const bubbleY = fy - 44 - ((t * 32 + phase) % 36);
    ctx.fillStyle = liquidColor;
    ctx.beginPath();
    ctx.arc(fx + Math.sin(t * 4 + phase) * 5, bubbleY, 4, 0, Math.PI * 2);
    ctx.fill();
  };

  drawFlask(w * 0.14, h * 0.74, '#10b981', 0);
  drawFlask(w * 0.86, h * 0.74, '#a855f7', 16);
}

function drawScenario(
  ctx: CanvasRenderingContext2D,
  scenario: CineScenarioId,
  w: number,
  h: number,
  t: number
) {
  switch (scenario) {
    case 'espaco':
      drawSpaceBackground(ctx, w, h, t);
      break;
    case 'floresta':
      drawForestBackground(ctx, w, h, t);
      break;
    case 'mar':
      drawOceanBackground(ctx, w, h, t);
      break;
    case 'cidade':
      drawCityBackground(ctx, w, h, t);
      break;
    case 'laboratorio':
      drawLabBackground(ctx, w, h, t);
      break;
  }
}

// --- DESENHO DOS PERSONAGENS (EXPRESSIVOS E INFANTIS) ---

function drawAstronaut(ctx: CanvasRenderingContext2D, t: number, glow: boolean) {
  // Mochila a jato
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.roundRect(-34, -18, 16, 40, 6);
  ctx.fill();

  // Chama do propulsor
  ctx.fillStyle = glow ? '#38bdf8' : '#f97316';
  ctx.beginPath();
  ctx.moveTo(-31, 22);
  ctx.lineTo(-21, 22);
  ctx.lineTo(-26, 36 + Math.sin(t * 25) * 6);
  ctx.closePath();
  ctx.fill();

  // Pernas e botas
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-16, 24, 12, 22);
  ctx.fillRect(4, 24, 12, 22);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.roundRect(-18, 42, 16, 10, 4);
  ctx.roundRect(2, 42, 16, 10, 4);
  ctx.fill();

  // Corpo do traje
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-22, -16, 44, 44, 14);
  ctx.fill();
  ctx.stroke();

  // Painel colorido no peito
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(-11, -4, 22, 14);
  ctx.fillStyle = glow ? '#fde047' : '#4ade80';
  ctx.beginPath();
  ctx.arc(-4, 3, 3, 0, Math.PI * 2);
  ctx.arc(5, 3, 3, 0, Math.PI * 2);
  ctx.fill();

  // Braços acenando
  const armWave = Math.sin(t * 6) * 0.35;
  ctx.save();
  ctx.translate(22, -6);
  ctx.rotate(-0.4 + armWave);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(0, -6, 22, 12, 6);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(-22, -6);
  ctx.rotate(0.4 - armWave);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-22, -6, 22, 12, 6);
  ctx.fill();
  ctx.restore();

  // Capacete
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -34, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Visor brilhante
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.roundRect(-17, -46, 34, 24, 10);
  ctx.fill();

  // Reflexo no visor
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-8, -39, 5, 3, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawRocket(ctx: CanvasRenderingContext2D, t: number, glow: boolean) {
  // Chama animada
  const flameH = 26 + Math.sin(t * 28) * 10;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.lineTo(14, 34);
  ctx.lineTo(0, 34 + flameH);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-8, 34);
  ctx.lineTo(8, 34);
  ctx.lineTo(0, 34 + flameH * 0.65);
  ctx.closePath();
  ctx.fill();

  // Aletas laterais
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-22, 10);
  ctx.lineTo(-40, 38);
  ctx.lineTo(-18, 32);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.lineTo(40, 38);
  ctx.lineTo(18, 32);
  ctx.closePath();
  ctx.fill();

  // Fuselagem branca
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.bezierCurveTo(28, -26, 26, 14, 20, 34);
  ctx.lineTo(-20, 34);
  ctx.bezierCurveTo(-26, 14, -28, -26, 0, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bico vermelho
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.quadraticCurveTo(15, -36, 18, -24);
  ctx.lineTo(-18, -24);
  ctx.quadraticCurveTo(-15, -36, 0, -56);
  ctx.closePath();
  ctx.fill();

  // Janela redonda
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (glow) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -2, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawButterfly(ctx: CanvasRenderingContext2D, t: number, glow: boolean) {
  const flap = 0.45 + 0.55 * Math.abs(Math.cos(t * 10));

  // Asas esquerdas
  ctx.save();
  ctx.scale(flap, 1);
  ctx.fillStyle = glow ? '#f472b6' : '#ec4899';
  ctx.beginPath();
  ctx.ellipse(-28, -14, 30, 22, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.ellipse(-22, 16, 22, 17, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-30, -14, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Asas direitas
  ctx.save();
  ctx.scale(flap, 1);
  ctx.fillStyle = glow ? '#f472b6' : '#ec4899';
  ctx.beginPath();
  ctx.ellipse(28, -14, 30, 22, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.ellipse(22, 16, 22, 17, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(30, -14, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Corpo central
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-6, -24, 12, 52, 6);
  ctx.fill();

  // Antenas
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-3, -22);
  ctx.quadraticCurveTo(-14, -40, -18, -36);
  ctx.moveTo(3, -22);
  ctx.quadraticCurveTo(14, -40, 18, -36);
  ctx.stroke();
}

function drawRobot(ctx: CanvasRenderingContext2D, t: number, glow: boolean) {
  // Antena
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(0, -64);
  ctx.stroke();
  ctx.fillStyle = glow ? '#fde047' : '#ef4444';
  ctx.beginPath();
  ctx.arc(0, -68, 7, 0, Math.PI * 2);
  ctx.fill();

  // Cabeça
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-26, -48, 52, 36, 10);
  ctx.fill();
  ctx.stroke();

  // Olhos LED
  const blink = Math.sin(t * 3) > -0.92;
  ctx.fillStyle = glow ? '#fef08a' : '#ffffff';
  if (blink) {
    ctx.beginPath();
    ctx.arc(-11, -32, 6, 0, Math.PI * 2);
    ctx.arc(11, -32, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-11, -32, 2.5, 0, Math.PI * 2);
    ctx.arc(11, -32, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(-16, -33, 10, 3);
    ctx.fillRect(6, -33, 10, 3);
  }

  // Sorriso
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -24, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Tronco
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-30, -8, 60, 46, 12);
  ctx.fill();
  ctx.stroke();

  // Painel luminoso no tronco
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(-18, 2, 36, 22, 6);
  ctx.fill();
  const ledColors = ['#4ade80', '#facc15', '#f43f5e'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = glow && Math.floor(t * 8 + i) % 2 === 0 ? '#ffffff' : ledColors[i];
    ctx.beginPath();
    ctx.arc(-10 + i * 10, 13, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Braços
  const wave = Math.sin(t * 5) * 8;
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 6);
  ctx.lineTo(-46, 18 + wave);
  ctx.moveTo(30, 6);
  ctx.lineTo(46, 18 - wave);
  ctx.stroke();

  // Rodinhas
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-16, 46, 10, 0, Math.PI * 2);
  ctx.arc(16, 46, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawFish(ctx: CanvasRenderingContext2D, t: number, glow: boolean) {
  const tailWag = Math.sin(t * 10) * 10;

  // Cauda balançando
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-54, -22 + tailWag);
  ctx.lineTo(-48, tailWag * 0.5);
  ctx.lineTo(-54, 22 + tailWag);
  ctx.closePath();
  ctx.fill();

  // Barbatana superior
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-10, -22);
  ctx.quadraticCurveTo(6, -42, 18, -20);
  ctx.closePath();
  ctx.fill();

  // Corpo colorido
  ctx.fillStyle = glow ? '#fb923c' : '#f97316';
  ctx.beginPath();
  ctx.ellipse(4, 0, 38, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // Listras tropicais
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-10, -22, 9, 44, 4);
  ctx.roundRect(8, -23, 8, 46, 4);
  ctx.fill();

  // Olho alegre
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(24, -6, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(26, -6, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Sorriso
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(28, 4, 7, 0.2 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
}

function drawCar(ctx: CanvasRenderingContext2D, t: number, glow: boolean) {
  // Feixe de farol quando luzes estão acesas
  if (glow) {
    const beam = ctx.createLinearGradient(52, 6, 155, 6);
    beam.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(50, -4);
    ctx.lineTo(155, -28);
    ctx.lineTo(155, 36);
    ctx.lineTo(50, 14);
    ctx.closePath();
    ctx.fill();
  }

  // Capota
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(-34, -4);
  ctx.quadraticCurveTo(-22, -34, 10, -34);
  ctx.quadraticCurveTo(28, -34, 38, -4);
  ctx.closePath();
  ctx.fill();

  // Janelas
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.roundRect(-22, -26, 22, 18, 5);
  ctx.roundRect(5, -26, 22, 18, 5);
  ctx.fill();

  // Carroceria
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.roundRect(-52, -6, 104, 30, 12);
  ctx.fill();

  // Farol dianteiro
  ctx.fillStyle = glow ? '#fef08a' : '#fde68a';
  ctx.beginPath();
  ctx.arc(48, 6, 6, 0, Math.PI * 2);
  ctx.fill();

  // Rodas girando
  const wheelAngle = t * 8;
  for (const wx of [-28, 28]) {
    ctx.save();
    ctx.translate(wx, 24);
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWaterDrop(ctx: CanvasRenderingContext2D, _t: number, glow: boolean) {
  ctx.fillStyle = glow ? '#7dd3fc' : '#38bdf8';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.bezierCurveTo(30, -4, 32, 34, 0, 34);
  ctx.bezierCurveTo(-32, 34, -30, -4, 0, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Olhinhos fofos
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-9, 6, 4, 0, Math.PI * 2);
  ctx.arc(9, 6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 12, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  character: CineCharacterId,
  t: number,
  glow: boolean
) {
  switch (character) {
    case 'astronauta':
      drawAstronaut(ctx, t, glow);
      break;
    case 'foguete':
      drawRocket(ctx, t, glow);
      break;
    case 'borboleta':
      drawButterfly(ctx, t, glow);
      break;
    case 'robo':
      drawRobot(ctx, t, glow);
      break;
    case 'peixe':
      drawFish(ctx, t, glow);
      break;
    case 'carro':
      drawCar(ctx, t, glow);
      break;
    case 'gota':
      drawWaterDrop(ctx, t, glow);
      break;
  }
}

// --- EFEITOS ESPECIAIS DA AÇÃO ---

function drawActionEffects(
  ctx: CanvasRenderingContext2D,
  action: CineActionId,
  cx: number,
  cy: number,
  t: number
) {
  if (action === 'luzes') {
    const pulse = 0.75 + 0.25 * Math.sin(t * 7);
    const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 130 * pulse);
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
    halo.addColorStop(0.5, 'rgba(56, 189, 248, 0.28)');
    halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 130 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Estrelinhas brilhantes em volta
    for (let i = 0; i < 8; i++) {
      const ang = t * 2.2 + (i * Math.PI) / 4;
      const dist = 62 + Math.sin(t * 5 + i) * 16;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (action === 'girar') {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, t * 4, t * 4 + Math.PI * 1.3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.beginPath();
    ctx.arc(cx, cy, 74, -t * 3.2, -t * 3.2 + Math.PI * 1.1);
    ctx.stroke();
  } else if (action === 'nadar') {
    for (let i = 0; i < 5; i++) {
      const bx = cx - 44 - i * 16;
      const by = cy + Math.sin(t * 6 + i) * 10 - i * 4;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (action === 'voar') {
    for (let i = 0; i < 6; i++) {
      const tx = cx - 46 - i * 14;
      const ty = cy + Math.sin(t * 5 - i * 0.7) * 8;
      ctx.fillStyle = `rgba(254, 240, 138, ${0.75 - i * 0.1})`;
      ctx.beginPath();
      ctx.arc(tx, ty, 5 - i * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function formatSec(sec: number): string {
  const clamped = Math.max(0, Math.min(DURATION_SECONDS, Math.floor(sec)));
  return `00:${clamped < 10 ? '0' : ''}${clamped}`;
}

export const ProceduralCinemaCanvas: React.FC<ProceduralCinemaCanvasProps> = ({
  scene,
  aspectRatio,
  playVersion,
  muted,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  const timeRef = useRef(0);
  const playingRef = useRef(true);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  // Sempre que um novo roteiro é gerado, reinicia do segundo 0 e dá play
  useEffect(() => {
    timeRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(true);
    playingRef.current = true;
  }, [
    playVersion,
    scene.character,
    scene.secondaryCharacter,
    scene.action,
    scene.scenario,
    aspectRatio,
  ]);

  // Loop de animação 60fps
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = aspectRatio === '9:16' ? 450 : 800;
    const height = aspectRatio === '9:16' ? 800 : 450;
    canvas.width = width;
    canvas.height = height;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let lastUiSync = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (playingRef.current) {
        timeRef.current += dt;
        if (timeRef.current >= DURATION_SECONDS) {
          timeRef.current = DURATION_SECONDS;
          playingRef.current = false;
          setIsPlaying(false);
          setCurrentTime(DURATION_SECONDS);
        }
      }

      const t = timeRef.current;
      const progress = t / DURATION_SECONDS;

      ctx.clearRect(0, 0, width, height);

      // 1. Cenário animado
      drawScenario(ctx, scene.scenario, width, height, t);

      // 2. Cinemática baseada na ação escolhida
      let cx = width * 0.5;
      let cy = height * 0.52;
      let rotation = 0;
      let scaleX = 1;
      let scaleY = 1;

      if (scene.action === 'voar') {
        cx = width * (0.22 + 0.56 * (0.5 - 0.5 * Math.cos(progress * Math.PI * 2)));
        cy = height * 0.44 + Math.sin(t * 2.6) * (height * 0.13);
        rotation = Math.cos(t * 2.6) * 0.14;
      } else if (scene.action === 'pular') {
        const bounce = Math.abs(Math.sin(t * 3.4));
        cx = width * 0.5 + Math.sin(t * 1.1) * (width * 0.18);
        cy = height * 0.68 - bounce * (height * 0.28);
        scaleX = bounce < 0.12 ? 1.12 : 0.96 + bounce * 0.04;
        scaleY = bounce < 0.12 ? 0.88 : 1.04 - bounce * 0.04;
      } else if (scene.action === 'girar') {
        cx = width * 0.5 + Math.cos(t * 1.4) * (width * 0.12);
        cy = height * 0.48 + Math.sin(t * 2.1) * (height * 0.08);
        rotation = t * Math.PI * 1.6;
      } else if (scene.action === 'nadar') {
        cx = width * (0.18 + 0.64 * ((progress * 1.15) % 1));
        cy = height * 0.5 + Math.sin(t * 4.2) * (height * 0.11);
        rotation = Math.cos(t * 4.2) * 0.16;
      } else if (scene.action === 'luzes') {
        cx = width * 0.5 + Math.sin(t * 1.6) * (width * 0.16);
        cy = height * 0.56 + Math.sin(t * 3.2) * 10;
      }

      // 3. Efeitos luminosos e rastros atrás dos personagens
      const hasCompanion = Boolean(scene.secondaryCharacter);
      const primaryX = hasCompanion ? cx - (aspectRatio === '9:16' ? 54 : 76) : cx;
      const primaryY = hasCompanion ? cy + Math.sin(t * 2.6 + 0.8) * 10 : cy;

      drawActionEffects(ctx, scene.action, primaryX, primaryY, t);

      // 4. Personagem acompanhante (ex.: foguete voando ao lado do astronauta)
      const baseScale = aspectRatio === '9:16' ? 1.08 : 1.06;
      if (scene.secondaryCharacter) {
        const compX = cx + (aspectRatio === '9:16' ? 62 : 96);
        const compY = cy - 16 + Math.cos(t * 2.8) * 16;
        const compRot =
          scene.secondaryCharacter === 'foguete'
            ? 0.42 + Math.sin(t * 2.4) * 0.12
            : rotation * 0.85;
        drawActionEffects(ctx, scene.action, compX, compY, t + 1.2);
        ctx.save();
        ctx.translate(compX, compY);
        ctx.rotate(compRot);
        ctx.scale(baseScale * 0.96 * scaleX, baseScale * 0.96 * scaleY);
        drawCharacter(ctx, scene.secondaryCharacter, t + 0.7, scene.action === 'luzes');
        ctx.restore();
      }

      // 5. Personagem principal com escala adequada ao formato
      ctx.save();
      ctx.translate(primaryX, primaryY);
      ctx.rotate(rotation);
      ctx.scale(baseScale * scaleX, baseScale * scaleY);
      drawCharacter(ctx, scene.character, t, scene.action === 'luzes');
      ctx.restore();

      // Filtro suave estilo aquarela se pedido no prompt
      if (scene.style === 'aquarela') {
        ctx.fillStyle = 'rgba(255, 250, 240, 0.12)';
        ctx.fillRect(0, 0, width, height);
      }

      // Sincroniza barra de progresso da UI ~15x/s para zero sobrecarga React
      if (now - lastUiSync > 65) {
        lastUiSync = now;
        setCurrentTime(timeRef.current);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [scene, aspectRatio]);

  const handleTogglePlay = () => {
    playTone('click', muted);
    if (timeRef.current >= DURATION_SECONDS) {
      timeRef.current = 0;
      setCurrentTime(0);
      setIsPlaying(true);
      playingRef.current = true;
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleReplay = () => {
    playTone('click', muted);
    timeRef.current = 0;
    setCurrentTime(0);
    setIsPlaying(true);
    playingRef.current = true;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    timeRef.current = val;
    setCurrentTime(val);
  };

  const charactersSummary = scene.secondaryCharacterLabel
    ? `${scene.characterLabel} + ${scene.secondaryCharacterLabel}`
    : scene.characterLabel;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-950 overflow-hidden shadow-sm">
      {/* Área do Canvas 60fps */}
      <div
        className={`relative w-full mx-auto ${
          aspectRatio === '9:16' ? 'max-w-[340px] aspect-[9/16]' : 'aspect-video'
        } bg-slate-900 flex items-center justify-center`}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Animação procedural de ${charactersSummary} realizando a ação ${scene.actionLabel} no cenário ${scene.scenarioLabel}`}
          className="w-full h-full block"
        />

        {/* Tag técnica no topo esquerdo */}
        <div className="pointer-events-none absolute top-3 left-3 rounded-lg bg-slate-950/75 border border-white/15 px-2.5 py-1 text-[11px] font-bold text-sky-200 inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>60fps · Motor Local</span>
        </div>

        {/* Selo educativo obrigatório */}
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-slate-950/85 border border-white/25 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">
          Simulação Criada por Código &amp; IA • Chrome Kids
        </div>
      </div>

      {/* Controles de Player de Vídeo Simulado (Play/Pause, Replay, Barra de Progresso 10s) */}
      <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausar animação' : 'Reproduzir animação'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-rose-600 text-white hover:bg-rose-500 transition-colors shrink-0"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Recomeçar animação do início"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs font-bold hover:bg-slate-700 transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay</span>
          </button>

          <div className="flex-1 flex items-center gap-2.5">
            <input
              type="range"
              min={0}
              max={DURATION_SECONDS}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Linha do tempo da animação de 10 segundos"
              className="w-full accent-rose-500 cursor-pointer h-2"
            />
            <span className="font-mono tabular-nums text-xs text-slate-200 shrink-0">
              {formatSec(currentTime)} / 00:10
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 border-t border-slate-800/80 pt-2">
          <span className="truncate">
            <strong className="text-white">Roteiro:</strong> {scene.originalPrompt}
          </span>
          <span className="text-emerald-300 font-semibold shrink-0">
            {charactersSummary} · {scene.actionLabel} · {scene.scenarioLabel}
          </span>
        </div>
      </div>
    </div>
  );
};
