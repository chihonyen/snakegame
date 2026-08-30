import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Position,
  Direction,
  FoodItem,
  GameState,
  GameSettings,
  GameStats,
  Particle,
} from '../types';
import {
  getStoredHighScore,
  saveHighScore,
  getStoredSettings,
  saveSettings,
  getStoredMaxLength,
  saveMaxLength,
} from '../utils/storage';
import { soundManager } from '../utils/audio';

const GRID_SIZE = 22;

const DIFFICULTY_SPEEDS = {
  EASY: 130,
  NORMAL: 90,
  HARD: 60,
};

interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  alpha: number;
  color: string;
}

export function useSnakeGame() {
  // Game Settings
  const [settings, setSettings] = useState<GameSettings>(() => {
    const loaded = getStoredSettings();
    soundManager.setMuted(!loaded.soundEnabled);
    return loaded;
  });

  // Game Status
  const [gameState, setGameState] = useState<GameState>('IDLE');
  
  // Game Entities
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ]);
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  // Scores & Statistics
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => getStoredHighScore());
  const [applesEaten, setApplesEaten] = useState<number>(0);
  const [goldenEaten, setGoldenEaten] = useState<number>(0);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);

  // References for reliable loop & anti-suicide direction queue
  const nextDirectionRef = useRef<Direction>('RIGHT');
  const lastProcessedDirectionRef = useRef<Direction>('RIGHT');
  const snakeRef = useRef<Position[]>(snake);
  const foodsRef = useRef<FoodItem[]>(foods);
  const scoreRef = useRef<number>(score);
  const gameStateRef = useRef<GameState>(gameState);
  const settingsRef = useRef<GameSettings>(settings);
  const gameTimerRef = useRef<number | null>(null);
  const elapsedTimerRef = useRef<number | null>(null);

  // Synchronize refs
  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);
  useEffect(() => {
    foodsRef.current = foods;
  }, [foods]);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Helper: Generate random empty position on the board
  const getRandomFreePosition = useCallback((occupied: Position[]): Position => {
    const freeCells: Position[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        const isOccupied = occupied.some((p) => p.x === x && p.y === y);
        if (!isOccupied) {
          freeCells.push({ x, y });
        }
      }
    }
    if (freeCells.length === 0) {
      return { x: 0, y: 0 };
    }
    const randomIndex = Math.floor(Math.random() * freeCells.length);
    return freeCells[randomIndex];
  }, []);

  // Helper: Spawn Food
  const spawnFood = useCallback(
    (currentSnake: Position[], currentFoods: FoodItem[]): FoodItem[] => {
      const occupied = [...currentSnake, ...currentFoods.map((f) => f.position)];
      const hasNormal = currentFoods.some((f) => f.type === 'normal');
      const nextFoods = [...currentFoods];

      // Ensure at least one normal apple
      if (!hasNormal) {
        const pos = getRandomFreePosition(occupied);
        nextFoods.push({
          id: `normal_${Date.now()}`,
          position: pos,
          type: 'normal',
          points: 10,
        });
      }

      // 20% chance to spawn a bonus Golden Apple if none exists
      const hasGolden = currentFoods.some((f) => f.type === 'golden');
      if (!hasGolden && Math.random() < 0.22) {
        const updatedOccupied = [...currentSnake, ...nextFoods.map((f) => f.position)];
        const goldenPos = getRandomFreePosition(updatedOccupied);
        const duration = 8000; // 8 seconds
        nextFoods.push({
          id: `golden_${Date.now()}`,
          position: goldenPos,
          type: 'golden',
          points: 30,
          totalDuration: duration,
          expiresAt: Date.now() + duration,
        });
      }

      return nextFoods;
    },
    [getRandomFreePosition]
  );

  // Spawn visual particle burst
  const triggerParticles = useCallback((x: number, y: number, color: string) => {
    const cellSize = 600 / GRID_SIZE;
    const px = x * cellSize + cellSize / 2;
    const py = y * cellSize + cellSize / 2;

    const newParticles: Particle[] = [];
    const count = color.includes('f59e0b') ? 22 : 14;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      newParticles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: color,
        alpha: 1,
        size: 2 + Math.random() * 3.5,
        life: 0,
        maxLife: 24 + Math.random() * 12,
      });
    }

    setParticles((prev) => [...prev, ...newParticles]);
  }, []);

  // Spawn floating score badge
  const triggerFloatingText = useCallback((x: number, y: number, text: string, color: string) => {
    const cellSize = 600 / GRID_SIZE;
    const px = x * cellSize + cellSize / 2;
    const py = y * cellSize + cellSize / 2;

    setFloatingTexts((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        text,
        x: px,
        y: py - 10,
        alpha: 1,
        color,
      },
    ]);
  }, []);

  // Update particles and floating texts in frame
  useEffect(() => {
    if (particles.length === 0 && floatingTexts.length === 0) return;

    const animId = requestAnimationFrame(() => {
      // Update particles
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vx: p.vx * 0.95,
            vy: p.vy * 0.95,
            life: p.life + 1,
            alpha: 1 - p.life / p.maxLife,
          }))
          .filter((p) => p.life < p.maxLife)
      );

      // Update floating texts
      setFloatingTexts((prev) =>
        prev
          .map((ft) => ({
            ...ft,
            y: ft.y - 0.9,
            alpha: ft.alpha - 0.025,
          }))
          .filter((ft) => ft.alpha > 0)
      );
    });

    return () => cancelAnimationFrame(animId);
  }, [particles, floatingTexts]);

  // Clean Expired Golden Apples
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const interval = setInterval(() => {
      const now = Date.now();
      setFoods((prev) => {
        const filtered = prev.filter((f) => {
          if (f.expiresAt && f.expiresAt <= now) {
            return false;
          }
          return true;
        });
        if (filtered.length !== prev.length) {
          // If all normal food was cleared, re-spawn
          return spawnFood(snakeRef.current, filtered);
        }
        return prev;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [gameState, spawnFood]);

  // End Game (Game Over)
  const gameOver = useCallback(() => {
    setGameState('GAME_OVER');
    const finalScore = scoreRef.current;
    const finalLength = snakeRef.current.length;

    // Check high score
    const isNew = saveHighScore(finalScore);
    setIsNewHighScore(isNew);
    if (isNew) {
      setHighScore(finalScore);
    }
    saveMaxLength(finalLength);
  }, []);

  // Main Game Step Loop Tick
  const gameTick = useCallback(() => {
    if (gameStateRef.current !== 'PLAYING') return;

    const currentSnake = [...snakeRef.current];
    const head = { ...currentSnake[0] };
    const currentDir = nextDirectionRef.current;
    lastProcessedDirectionRef.current = currentDir;
    setDirection(currentDir);

    // Calculate new head coordinates
    if (currentDir === 'UP') head.y -= 1;
    else if (currentDir === 'DOWN') head.y += 1;
    else if (currentDir === 'LEFT') head.x -= 1;
    else if (currentDir === 'RIGHT') head.x += 1;

    // Wall Collision Handling
    const wrap = settingsRef.current.wrapWalls;
    if (wrap) {
      head.x = (head.x + GRID_SIZE) % GRID_SIZE;
      head.y = (head.y + GRID_SIZE) % GRID_SIZE;
    } else {
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
      }
    }

    // Self-Collision Handling
    const hitsSelf = currentSnake.some((seg) => seg.x === head.x && seg.y === head.y);
    if (hitsSelf) {
      gameOver();
      return;
    }

    // Movement: prepend new head
    currentSnake.unshift(head);

    // Food Collision Check
    const currentFoods = foodsRef.current;
    const eatenIndex = currentFoods.findIndex(
      (f) => f.position.x === head.x && f.position.y === head.y
    );

    if (eatenIndex !== -1) {
      const eatenFood = currentFoods[eatenIndex];
      const points = eatenFood.points;

      // Sound & Visuals
      if (eatenFood.type === 'golden') {
        soundManager.playEatGolden();
        triggerParticles(head.x, head.y, '#f59e0b');
        triggerFloatingText(head.x, head.y, `+${points} 金果實!`, '#f59e0b');
        setGoldenEaten((c) => c + 1);
      } else {
        soundManager.playEatNormal();
        triggerParticles(head.x, head.y, '#ef4444');
        triggerFloatingText(head.x, head.y, `+${points}`, '#34d399');
        setApplesEaten((c) => c + 1);
      }

      setScore((s) => s + points);

      // Remove eaten food and spawn new
      const remainingFoods = currentFoods.filter((_, idx) => idx !== eatenIndex);
      const nextFoods = spawnFood(currentSnake, remainingFoods);
      setFoods(nextFoods);

      // Snake grows, do not pop tail
    } else {
      // Normal step: remove tail segment
      currentSnake.pop();
    }

    setSnake(currentSnake);
  }, [gameOver, spawnFood, triggerParticles, triggerFloatingText]);

  // Game Loop interval based on speed & dynamic acceleration
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
        gameTimerRef.current = null;
      }
      return;
    }

    const baseSpeed = DIFFICULTY_SPEEDS[settings.difficulty] || 90;
    // Slight speedup as snake grows / score increases (up to 30ms faster)
    const speedBoost = Math.min(30, Math.floor(score / 40) * 3);
    const effectiveInterval = Math.max(45, baseSpeed - speedBoost);

    gameTimerRef.current = window.setInterval(gameTick, effectiveInterval);

    return () => {
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
        gameTimerRef.current = null;
      }
    };
  }, [gameState, settings.difficulty, score, gameTick]);

  // Duration Timer (counts active playing seconds)
  useEffect(() => {
    if (gameState === 'PLAYING') {
      elapsedTimerRef.current = window.setInterval(() => {
        setDurationSeconds((d) => d + 1);
      }, 1000);
    } else {
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current);
        elapsedTimerRef.current = null;
      }
    }
    return () => {
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current);
        elapsedTimerRef.current = null;
      }
    };
  }, [gameState]);

  // Start / Restart Game
  const restartGame = useCallback(() => {
    const initialSnake: Position[] = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    setSnake(initialSnake);
    setDirection('RIGHT');
    nextDirectionRef.current = 'RIGHT';
    lastProcessedDirectionRef.current = 'RIGHT';
    setScore(0);
    setApplesEaten(0);
    setGoldenEaten(0);
    setDurationSeconds(0);
    setIsNewHighScore(false);
    setParticles([]);
    setFloatingTexts([]);

    const initialFoods: FoodItem[] = [
      {
        id: `initial_food`,
        position: getRandomFreePosition(initialSnake),
        type: 'normal',
        points: 10,
      },
    ];
    setFoods(initialFoods);
    setGameState('PLAYING');
  }, [getRandomFreePosition]);

  // Direction Change Handler (with anti-suicide reverse prevention)
  const changeDirection = useCallback((newDir: Direction) => {
    const lastDir = lastProcessedDirectionRef.current;

    // Prevent immediate 180 reverse
    if (
      (newDir === 'UP' && lastDir === 'DOWN') ||
      (newDir === 'DOWN' && lastDir === 'UP') ||
      (newDir === 'LEFT' && lastDir === 'RIGHT') ||
      (newDir === 'RIGHT' && lastDir === 'LEFT')
    ) {
      return;
    }

    nextDirectionRef.current = newDir;

    // If IDLE, pressing a direction starts the game immediately
    if (gameStateRef.current === 'IDLE') {
      restartGame();
    }
  }, [restartGame]);

  // Pause / Resume Toggle
  const togglePause = useCallback(() => {
    soundManager.playClick();
    setGameState((prev) => {
      if (prev === 'PLAYING') return 'PAUSED';
      if (prev === 'PAUSED') return 'PLAYING';
      if (prev === 'IDLE') {
        restartGame();
        return 'PLAYING';
      }
      return prev;
    });
  }, [restartGame]);

  // Keyboard Event Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for game keys
      const gameKeys = [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
        ' ',
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
      ];
      if (gameKeys.includes(e.code) || gameKeys.includes(e.key)) {
        e.preventDefault();
      }

      // Restart shortcuts
      if (e.key === 'r' || e.key === 'R') {
        soundManager.playClick();
        restartGame();
        return;
      }

      // Game Over restart with Enter or Space
      if (gameStateRef.current === 'GAME_OVER') {
        if (e.key === 'Enter' || e.code === 'Space' || e.key === ' ') {
          soundManager.playClick();
          restartGame();
          return;
        }
      }

      // Space key for Pause/Resume/Start
      if (e.code === 'Space' || e.key === ' ') {
        togglePause();
        return;
      }

      // Movement keys
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          changeDirection('UP');
          break;
        case 'ArrowDown':
        case 'KeyS':
          changeDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'KeyA':
          changeDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'KeyD':
          changeDirection('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, restartGame, togglePause]);

  // Settings update
  const updateSettings = useCallback((newSettings: Partial<GameSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated);
      return updated;
    });
  }, []);

  // Compute Golden Food remaining time
  const activeGoldenFood = foods.find((f) => f.type === 'golden') || null;
  const goldenRemainingSecs =
    activeGoldenFood && activeGoldenFood.expiresAt
      ? Math.max(0, (activeGoldenFood.expiresAt - Date.now()) / 1000)
      : 0;

  const currentStats: GameStats = {
    score,
    highScore,
    applesEaten,
    goldenEaten,
    maxLength: Math.max(snake.length, getStoredMaxLength()),
    durationSeconds,
    isNewHighScore,
  };

  return {
    gridSize: GRID_SIZE,
    snake,
    direction,
    foods,
    particles,
    floatingTexts,
    score,
    highScore,
    applesEaten,
    goldenEaten,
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
  };
}
