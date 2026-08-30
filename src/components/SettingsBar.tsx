import React from 'react';
import { Volume2, VolumeX, Pause, Play, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { Difficulty, GameSettings, GameState } from '../types';
import { soundManager } from '../utils/audio';

interface SettingsBarProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  gameState: GameState;
  onTogglePause: () => void;
  onRestart: () => void;
}

export const SettingsBar: React.FC<SettingsBarProps> = ({
  settings,
  onUpdateSettings,
  gameState,
  onTogglePause,
  onRestart,
}) => {
  const toggleSound = () => {
    const next = !settings.soundEnabled;
    onUpdateSettings({ soundEnabled: next });
    soundManager.setMuted(!next);
    if (next) {
      soundManager.playClick();
    }
  };

  const handleDifficultyChange = (diff: Difficulty) => {
    soundManager.playClick();
    onUpdateSettings({ difficulty: diff });
  };

  const toggleWrapWalls = () => {
    soundManager.playClick();
    onUpdateSettings({ wrapWalls: !settings.wrapWalls });
  };

  return (
    <div id="settings-bar" className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-2.5 bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl px-4 py-2.5 shadow-lg text-sm text-slate-300">
      {/* Left group: Difficulty selector */}
      <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
        <span className="text-xs text-slate-400 px-2 font-medium">難度</span>
        {(['EASY', 'NORMAL', 'HARD'] as Difficulty[]).map((diff) => {
          const labels: Record<Difficulty, string> = {
            EASY: '休閒',
            NORMAL: '標準',
            HARD: '極速',
          };
          const isSelected = settings.difficulty === diff;
          return (
            <button
              key={diff}
              id={`btn-difficulty-${diff.toLowerCase()}`}
              onClick={() => handleDifficultyChange(diff)}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500 text-slate-950 font-semibold shadow-sm shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {labels[diff]}
            </button>
          );
        })}
      </div>

      {/* Center group: Mode & Options */}
      <div className="flex items-center gap-2">
        <button
          id="btn-toggle-wrap-walls"
          onClick={toggleWrapWalls}
          title={settings.wrapWalls ? '穿牆模式（撞牆會從對面出現）' : '撞牆死亡（碰壁即遊戲結束）'}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-xl font-medium border transition-all cursor-pointer ${
            settings.wrapWalls
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/20'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
          }`}
        >
          {settings.wrapWalls ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>穿牆模式</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
              <span>經典邊界</span>
            </>
          )}
        </button>

        {/* Audio Toggle */}
        <button
          id="btn-toggle-sound"
          onClick={toggleSound}
          aria-label={settings.soundEnabled ? '關閉音效' : '開啟音效'}
          className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
            settings.soundEnabled
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-400'
          }`}
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Right group: Play/Pause and Restart */}
      <div className="flex items-center gap-2">
        {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
          <button
            id="btn-toggle-pause"
            onClick={onTogglePause}
            className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-xl font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all cursor-pointer active:scale-95"
          >
            {gameState === 'PAUSED' ? (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                <span>繼續</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-400" />
                <span>暫停</span>
              </>
            )}
          </button>
        ) : null}

        <button
          id="btn-quick-restart"
          onClick={onRestart}
          title="重新開始 (R)"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-xl font-semibold bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
          <span>重新開始</span>
        </button>
      </div>
    </div>
  );
};
