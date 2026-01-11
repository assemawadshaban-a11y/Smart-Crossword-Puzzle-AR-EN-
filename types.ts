
export type Direction = 'across' | 'down';

export interface WordPlacement {
  id: string;
  word: string;
  clue: string;
  x: number;
  y: number;
  direction: Direction;
  number?: number;
}

export interface PuzzleData {
  id: string;
  title: string;
  gridSize: number;
  words: WordPlacement[];
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PuzzlePool {
  easy: PuzzleData[];
  medium: PuzzleData[];
  hard: PuzzleData[];
}

export interface GameState {
  currentPuzzle: PuzzleData | null;
  userGrid: string[][];
  isComplete: boolean;
  score: number;
  timer: number;
  hintsUsed: number;
  difficulty: Difficulty;
  language: 'ar' | 'en';
  theme: 'dark' | 'light';
  loading: boolean;
  pool: PuzzlePool;
}

export interface CellSelection {
  x: number;
  y: number;
  direction: Direction;
}
