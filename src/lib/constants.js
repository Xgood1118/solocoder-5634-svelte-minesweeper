export const GameStatus = {
  IDLE: 'idle',
  PLAYING: 'playing',
  WON: 'won',
  LOST: 'lost',
  PAUSED: 'paused'
}

export const CellState = {
  HIDDEN: 'hidden',
  REVEALED: 'revealed',
  FLAGGED: 'flagged',
  QUESTIONED: 'questioned'
}

export const DifficultyPresets = {
  easy: { name: '简单', width: 9, height: 9, mines: 10 },
  medium: { name: '中等', width: 16, height: 16, mines: 40 },
  hard: { name: '困难', width: 30, height: 16, mines: 99 },
  custom: { name: '自定义', width: 16, height: 16, mines: 40 }
}

export const MAX_LIVES = 3
export const MAX_HINTS = 3
