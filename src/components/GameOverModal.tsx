import React, { useEffect } from 'react';
import { RotateCcw, Trophy, Sparkles, Apple, Activity, Clock, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameStats } from '../types';
import { soundManager } from '../utils/audio';

interface GameOverModalProps {
  stats: GameStats;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ stats, onRestart }) => {
  useEffect(() => {
    if (stats.isNewHighScore) {
      soundManager.playHighScore();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#f59e0b', '#3b82f6', '#ec4899'],
        });
      } catch (e) {
        console.error(e);
      }
    } else {
      soundManager.playGameOver();
    }
  }, [stats.isNewHighScore]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}分 ${s}秒`;
  };

  return (
    <div id="game-over-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        id="game-over-card"
        className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-2xl shadow-emerald-950/40 relative overflow-hidden"
      >
        {/* Decorative ambient glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header banner */}
        <div className="text-center space-y-2 mb-6">
          {stats.isNewHighScore ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wide animate-bounce">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>新紀錄誕生！NEW RECORD</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium tracking-wide">
              <span>遊戲結束 GAME OVER</span>
            </div>
          )}

          <h2 className="text-3xl font-bold font-['Outfit'] text-slate-100">
            {stats.isNewHighScore ? '太強了，刷新最高分！' : '哎呀，挑戰結束！'}
          </h2>
          <p className="text-slate-400 text-xs">
            按鍵盤 <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">Enter</kbd> 或點擊下方按鈕重新開始
          </p>
        </div>

        {/* Main Final Score Highlight */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-center mb-5">
          <span className="text-xs text-slate-400 font-medium">本次最終得分</span>
          <div className="text-5xl font-extrabold font-['Outfit'] text-emerald-400 mt-1 tracking-tight">
            {stats.score}
          </div>
          {stats.isNewHighScore && (
            <span className="inline-block mt-1 text-[11px] text-amber-400 font-medium">
              ★ 超越了之前的紀錄！
            </span>
          )}
        </div>

        {/* Breakdown Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-6 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>歷史最高</span>
            </span>
            <span className="font-bold font-['Outfit'] text-slate-200 text-sm">
              {stats.highScore}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Apple className="w-3.5 h-3.5 text-rose-400" />
              <span>果實總數</span>
            </span>
            <span className="font-bold font-['Outfit'] text-slate-200 text-sm">
              {stats.applesEaten}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>最大身長</span>
            </span>
            <span className="font-bold font-['Outfit'] text-slate-200 text-sm">
              {stats.maxLength} 節
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800/80">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>存活時間</span>
            </span>
            <span className="font-bold font-['Outfit'] text-slate-200 text-sm">
              {formatTime(stats.durationSeconds)}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          id="btn-game-over-restart"
          onClick={() => {
            soundManager.playClick();
            onRestart();
          }}
          className="w-full py-3.5 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer active:scale-98"
        >
          <RotateCcw className="w-5 h-5" />
          <span>再玩一次 (重新開始)</span>
        </button>
      </div>
    </div>
  );
};
