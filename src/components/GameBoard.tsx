import React, { useRef, useEffect, useCallback } from 'react';
import { Play } from 'lucide-react';
import { Position, Direction, FoodItem, Particle, GameState, GameSettings } from '../types';

interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  alpha: number;
  color: string;
}

interface GameBoardProps {
  gridSize: number;
  snake: Position[];
  direction: Direction;
  foods: FoodItem[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  gameState: GameState;
  settings: GameSettings;
  onStartOrResume: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gridSize,
  snake,
  direction,
  foods,
  particles,
  floatingTexts,
  gameState,
  settings,
  onStartOrResume,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Draw Game Board Loop
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellSize = width / gridSize;

    // Clear background
    ctx.fillStyle = '#090d16'; // deep modern slate-950
    ctx.fillRect(0, 0, width, height);

    // Subtle modern grid pattern
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)'; // slate-800 subtle
    for (let i = 0; i <= gridSize; i++) {
      const pos = i * cellSize;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(width, pos);
      ctx.stroke();
    }

    // Border glow
    if (settings.wrapWalls) {
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)'; // Indigo portal
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
    } else {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)'; // Emerald classic
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
    }

    // Draw Particles
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw Foods
    foods.forEach((food) => {
      const cx = food.position.x * cellSize + cellSize / 2;
      const cy = food.position.y * cellSize + cellSize / 2;
      const radius = (cellSize / 2) * 0.78;

      ctx.save();
      if (food.type === 'golden') {
        // Golden apple with pulsing halo
        const pulse = 1 + Math.sin(Date.now() / 150) * 0.15;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14 * pulse;

        // Golden aura
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius * 1.3);
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.5, '#f59e0b');
        grad.addColorStop(1, '#b45309');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Crown/Star sparkle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - radius * 0.3, cy - radius * 0.3, radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Classic Juicy Red Apple
        ctx.shadowColor = 'rgba(239, 68, 68, 0.7)';
        ctx.shadowBlur = 10;

        const grad = ctx.createRadialGradient(
          cx - radius * 0.25,
          cy - radius * 0.25,
          radius * 0.1,
          cx,
          cy,
          radius
        );
        grad.addColorStop(0, '#fca5a5');
        grad.addColorStop(0.35, '#ef4444');
        grad.addColorStop(1, '#991b1b');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        // Leaf on top
        ctx.fillStyle = '#22c55e';
        ctx.shadowColor = 'transparent';
        ctx.beginPath();
        ctx.ellipse(
          cx + radius * 0.25,
          cy - radius * 0.85,
          radius * 0.4,
          radius * 0.2,
          Math.PI / 4,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // White glossy highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(cx - radius * 0.35, cy - radius * 0.35, radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Draw Snake Body
    if (snake.length > 0) {
      // Draw body segments (from tail to head)
      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const isHead = i === 0;
        const cx = seg.x * cellSize + cellSize / 2;
        const cy = seg.y * cellSize + cellSize / 2;
        const pad = isHead ? 1 : 2;
        const segRadius = (cellSize - pad * 2) / 2;

        ctx.save();
        if (isHead) {
          // Head Styling
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 12;

          const headGrad = ctx.createRadialGradient(
            cx - 2,
            cy - 2,
            2,
            cx,
            cy,
            segRadius * 1.1
          );
          headGrad.addColorStop(0, '#6ee7b7');
          headGrad.addColorStop(0.6, '#10b981');
          headGrad.addColorStop(1, '#047857');

          ctx.fillStyle = headGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, segRadius, 0, Math.PI * 2);
          ctx.fill();

          // Snake Eyes
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = '#ffffff';

          let eye1 = { x: cx - segRadius * 0.45, y: cy - segRadius * 0.45 };
          let eye2 = { x: cx + segRadius * 0.45, y: cy - segRadius * 0.45 };
          let pupilOffset = { x: 0, y: 0 };

          if (direction === 'UP') {
            eye1 = { x: cx - segRadius * 0.45, y: cy - segRadius * 0.35 };
            eye2 = { x: cx + segRadius * 0.45, y: cy - segRadius * 0.35 };
            pupilOffset = { x: 0, y: -1.5 };
          } else if (direction === 'DOWN') {
            eye1 = { x: cx - segRadius * 0.45, y: cy + segRadius * 0.35 };
            eye2 = { x: cx + segRadius * 0.45, y: cy + segRadius * 0.35 };
            pupilOffset = { x: 0, y: 1.5 };
          } else if (direction === 'LEFT') {
            eye1 = { x: cx - segRadius * 0.35, y: cy - segRadius * 0.45 };
            eye2 = { x: cx - segRadius * 0.35, y: cy + segRadius * 0.45 };
            pupilOffset = { x: -1.5, y: 0 };
          } else if (direction === 'RIGHT') {
            eye1 = { x: cx + segRadius * 0.35, y: cy - segRadius * 0.45 };
            eye2 = { x: cx + segRadius * 0.35, y: cy + segRadius * 0.45 };
            pupilOffset = { x: 1.5, y: 0 };
          }

          const eyeRadius = segRadius * 0.3;
          const pupilRadius = segRadius * 0.16;

          // Eye whites
          ctx.beginPath();
          ctx.arc(eye1.x, eye1.y, eyeRadius, 0, Math.PI * 2);
          ctx.arc(eye2.x, eye2.y, eyeRadius, 0, Math.PI * 2);
          ctx.fill();

          // Pupils (Black)
          ctx.fillStyle = '#022c22';
          ctx.beginPath();
          ctx.arc(eye1.x + pupilOffset.x, eye1.y + pupilOffset.y, pupilRadius, 0, Math.PI * 2);
          ctx.arc(eye2.x + pupilOffset.x, eye2.y + pupilOffset.y, pupilRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Body Segments with smooth tapering gradient
          const factor = 1 - (i / snake.length) * 0.45;
          const greenVal = Math.round(185 * factor);

          ctx.fillStyle = `rgb(16, ${Math.max(120, greenVal)}, 129)`;
          ctx.beginPath();
          ctx.arc(cx, cy, segRadius * (0.85 + 0.15 * factor), 0, Math.PI * 2);
          ctx.fill();

          // Inner highlight line
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.beginPath();
          ctx.arc(cx, cy - segRadius * 0.25, segRadius * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Floating Score Texts
    floatingTexts.forEach((ft) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = ft.color;
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 8;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }, [gridSize, snake, direction, foods, particles, floatingTexts, settings]);

  // Canvas size synchronization with high DPI
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const size = Math.min(container.clientWidth, 600);
      const dpr = window.devicePixelRatio || 1;

      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
      }
      draw();
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div
      ref={containerRef}
      id="game-board-wrapper"
      className="w-full max-w-2xl aspect-square relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-800/90 bg-slate-950 flex items-center justify-center select-none"
    >
      <canvas ref={canvasRef} id="snake-canvas" className="block cursor-pointer" onClick={onStartOrResume} />

      {/* IDLE Overlay */}
      {gameState === 'IDLE' && (
        <div
          id="overlay-idle"
          onClick={onStartOrResume}
          className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all hover:bg-slate-950/60"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4 text-emerald-400 shadow-lg shadow-emerald-500/20 animate-pulse">
            <Play className="w-8 h-8 fill-emerald-400 translate-x-0.5" />
          </div>
          <h3 className="text-2xl font-bold font-['Outfit'] text-slate-100 mb-1">
            準備好了嗎？
          </h3>
          <p className="text-sm text-slate-300 mb-4 max-w-xs">
            按方向鍵、WASD 或空白鍵開始遊戲
          </p>
          <button
            id="btn-start-game"
            onClick={(e) => {
              e.stopPropagation();
              onStartOrResume();
            }}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-md shadow-emerald-500/30 transition-transform active:scale-95 cursor-pointer"
          >
            立即開始 (Space)
          </button>
        </div>
      )}

      {/* PAUSED Overlay */}
      {gameState === 'PAUSED' && (
        <div
          id="overlay-paused"
          onClick={onStartOrResume}
          className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center cursor-pointer"
        >
          <div className="px-5 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-700 shadow-xl flex items-center gap-3 mb-3">
            <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
            <h3 className="text-xl font-bold font-['Outfit'] text-slate-100">
              遊戲已暫停
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            按鍵盤 <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">Space</kbd> 或點擊畫面繼續
          </p>
        </div>
      )}
    </div>
  );
};
