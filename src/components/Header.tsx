import React from 'react';
import { Gamepad2 } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header id="game-header" className="w-full max-w-2xl flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-md shadow-emerald-500/20 text-slate-950">
          <Gamepad2 className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-['Outfit'] text-slate-100 tracking-tight flex items-center gap-2">
            <span>貪食蛇</span>
            <span className="text-emerald-400 font-semibold text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              SNAKE
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            經典現代網頁版 · 鍵盤控制 · 即時計分
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hidden sm:inline-block">
          v1.0.0
        </span>
      </div>
    </header>
  );
};
