import React from 'react';
import { Header } from './components/Header';
import { ScoreBoard } from './components/ScoreBoard';
import { SettingsBar } from './components/SettingsBar';
import { GameBoard } from './components/GameBoard';
import { ControlsGuide } from './components/ControlsGuide';
import { GameOverModal } from './components/GameOverModal';
import { useSnakeGame } from './hooks/useSnakeGame';

export default function App() {
  const {
    gridSize,
    snake,
    direction,
    foods,
    particles,
    floatingTexts,
    score,
    highScore,
    applesEaten,
    durationSeconds,
    activeGoldenFood,
    goldenRemainingSecs,
    gameState,
    settings,
    currentStats,
    restartGame,
    togglePause,
    changeDirection,
    updateSettings,
  } = useSnakeGame();

  return (
    <main
      id="snake-game-app"
      className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-start p-3 sm:p-6 md:p-8 font-['Plus_Jakarta_Sans',sans-serif] selection:bg-emerald-500/30 selection:text-emerald-300"
    >
      {/* Background ambient lighting */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-2xl flex flex-col items-center gap-4 sm:gap-5 z-10">
        {/* Header */}
        <Header />

        {/* Score & HUD */}
        <ScoreBoard
          score={score}
          highScore={highScore}
          snakeLength={snake.length}
          applesEaten={applesEaten}
          activeGoldenFood={activeGoldenFood}
          goldenRemainingSecs={goldenRemainingSecs}
          durationSeconds={durationSeconds}
        />

        {/* Settings & Quick Controls */}
        <SettingsBar
          settings={settings}
          onUpdateSettings={updateSettings}
          gameState={gameState}
          onTogglePause={togglePause}
          onRestart={restartGame}
        />

        {/* Main Canvas Game Area */}
        <GameBoard
          gridSize={gridSize}
          snake={snake}
          direction={direction}
          foods={foods}
          particles={particles}
          floatingTexts={floatingTexts}
          gameState={gameState}
          settings={settings}
          onStartOrResume={gameState === 'PAUSED' || gameState === 'IDLE' ? togglePause : () => {}}
        />

        {/* Interactive Keyboard & Virtual D-Pad Controls */}
        <ControlsGuide
          onDirectionChange={changeDirection}
          currentDirection={direction}
        />

        {/* Footer info */}
        <footer className="text-center text-xs text-slate-500 pt-1 pb-4">
          <p>貪食蛇遊戲 · 採用 HTML5 Canvas & JavaScript / TypeScript 實現</p>
        </footer>
      </div>

      {/* Game Over Popup Modal */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          stats={currentStats}
          onRestart={restartGame}
        />
      )}
    </main>
  );
}

