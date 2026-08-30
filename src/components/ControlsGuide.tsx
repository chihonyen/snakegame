import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, CornerDownLeft, Space } from 'lucide-react';
import { Direction } from '../types';

interface ControlsGuideProps {
  onDirectionChange: (dir: Direction) => void;
  currentDirection: Direction;
}

export const ControlsGuide: React.FC<ControlsGuideProps> = ({
  onDirectionChange,
  currentDirection,
}) => {
  return (
    <div id="controls-section" className="w-full max-w-2xl flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-sm border border-slate-800/80 rounded-2xl p-4 text-xs text-slate-400">
      {/* Keyboard instructions */}
      <div className="flex-1 space-y-2 text-center md:text-left">
        <div className="text-slate-300 font-semibold text-sm flex items-center justify-center md:justify-start gap-2">
          <span>操作指南</span>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">鍵盤 / 觸控</span>
        </div>
        
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-slate-400 text-xs">
          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] shadow-sm">↑</span>
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] shadow-sm">↓</span>
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] shadow-sm">←</span>
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] shadow-sm">→</span>
            <span>或 WASD 移動</span>
          </div>

          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <span className="inline-flex items-center gap-1 px-1.5 h-5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px] shadow-sm">
              <Space className="w-3 h-3" /> Space
            </span>
            <span>暫停 / 繼續</span>
          </div>

          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] shadow-sm">R</span>
            <span>重新開始</span>
          </div>

          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px] shadow-sm">
              <CornerDownLeft className="w-2.5 h-2.5" /> Enter
            </span>
            <span>遊戲結束重玩</span>
          </div>
        </div>
      </div>

      {/* On-screen touch/click D-Pad */}
      <div id="virtual-dpad" className="flex flex-col items-center select-none pt-1">
        <button
          id="btn-dpad-up"
          onClick={() => onDirectionChange('UP')}
          aria-label="向上移動"
          className={`w-11 h-11 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all active:scale-90 shadow-md ${
            currentDirection === 'UP' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'text-slate-300'
          }`}
        >
          <ArrowUp className="w-5 h-5" />
        </button>

        <div className="flex gap-2 my-1">
          <button
            id="btn-dpad-left"
            onClick={() => onDirectionChange('LEFT')}
            aria-label="向左移動"
            className={`w-11 h-11 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all active:scale-90 shadow-md ${
              currentDirection === 'LEFT' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'text-slate-300'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <button
            id="btn-dpad-down"
            onClick={() => onDirectionChange('DOWN')}
            aria-label="向下移動"
            className={`w-11 h-11 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all active:scale-90 shadow-md ${
              currentDirection === 'DOWN' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'text-slate-300'
            }`}
          >
            <ArrowDown className="w-5 h-5" />
          </button>

          <button
            id="btn-dpad-right"
            onClick={() => onDirectionChange('RIGHT')}
            aria-label="向右移動"
            className={`w-11 h-11 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all active:scale-90 shadow-md ${
              currentDirection === 'RIGHT' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'text-slate-300'
            }`}
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
