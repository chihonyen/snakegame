import React from 'react';
import { Trophy, Apple, Sparkles, Activity, Clock } from 'lucide-react';
import { FoodItem } from '../types';

interface ScoreBoardProps {
  score: number;
  highScore: number;
  snakeLength: number;
  applesEaten: number;
  activeGoldenFood: FoodItem | null;
  goldenRemainingSecs?: number;
  durationSeconds: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  score,
  highScore,
  snakeLength,
  applesEaten,
  activeGoldenFood,
  goldenRemainingSecs = 0,
  durationSeconds,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div id="score-board-container" className="w-full max-w-2xl bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 md:p-5 shadow-xl transition-all">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
        {/* Current Score */}
        <div id="card-current-score" className="flex flex-col bg-slate-950/70 border border-emerald-500/20 rounded-xl p-3 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>目前得分</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 opacity-75" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Outfit'] text-emerald-400 tracking-tight">
            {score}
          </div>
          <div className="absolute -right-2 -bottom-2 w-12 h-12 bg-emerald-500/5 rounded-full blur-sm pointer-events-none" />
        </div>

        {/* High Score */}
        <div id="card-high-score" className="flex flex-col bg-slate-950/70 border border-amber-500/20 rounded-xl p-3 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>歷史最高</span>
            <Trophy className="w-3.5 h-3.5 text-amber-400 opacity-75" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Outfit'] text-amber-400 tracking-tight">
            {highScore}
          </div>
          <div className="absolute -right-2 -bottom-2 w-12 h-12 bg-amber-500/5 rounded-full blur-sm pointer-events-none" />
        </div>

        {/* Apples Eaten */}
        <div id="card-apples-eaten" className="flex flex-col bg-slate-950/70 border border-rose-500/20 rounded-xl p-3 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>吃掉果實</span>
            <Apple className="w-3.5 h-3.5 text-rose-400 opacity-75" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Outfit'] text-rose-400 tracking-tight">
            {applesEaten}
          </div>
          <div className="absolute -right-2 -bottom-2 w-12 h-12 bg-rose-500/5 rounded-full blur-sm pointer-events-none" />
        </div>

        {/* Snake Length & Time */}
        <div id="card-stats-length" className="flex flex-col bg-slate-950/70 border border-cyan-500/20 rounded-xl p-3 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>長度 / 時間</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400 opacity-75" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-['Outfit'] text-cyan-400 tracking-tight">
              {snakeLength}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              {formatTime(durationSeconds)}
            </span>
          </div>
          <div className="absolute -right-2 -bottom-2 w-12 h-12 bg-cyan-500/5 rounded-full blur-sm pointer-events-none" />
        </div>
      </div>

      {/* Golden Apple active timer banner */}
      {activeGoldenFood && goldenRemainingSecs > 0 && (
        <div id="golden-food-timer-bar" className="mt-3 flex items-center justify-between bg-amber-950/40 border border-amber-500/30 rounded-xl px-3.5 py-2 text-xs text-amber-200 animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]"></span>
            <span className="font-semibold text-amber-300">✨ 金色神聖果實已出現！(+30分)</span>
          </div>
          <div className="font-mono font-bold text-amber-300">
            倒數 {goldenRemainingSecs.toFixed(1)}s
          </div>
        </div>
      )}
    </div>
  );
};
