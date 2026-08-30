export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Position {
  x: number;
  y: number;
}

export type FoodType = 'normal' | 'golden' | 'speed';

export interface FoodItem {
  id: string;
  position: Position;
  type: FoodType;
  points: number;
  expiresAt?: number; // for temporary bonus food
  totalDuration?: number;
}

export type GameState = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

export interface GameSettings {
  difficulty: Difficulty;
  soundEnabled: boolean;
  wrapWalls: boolean;
}

export interface GameStats {
  score: number;
  highScore: number;
  applesEaten: number;
  goldenEaten: number;
  maxLength: number;
  durationSeconds: number;
  isNewHighScore: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  life: number;
  maxLife: number;
}
