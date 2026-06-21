import { writable, derived, get } from 'svelte/store'
import { GameStatus, DifficultyPresets, MAX_LIVES, MAX_HINTS } from './constants.js'
import {
  createEmptyBoard,
  placeMines,
  revealCell,
  revealAroundNumber,
  toggleFlag,
  checkWin,
  revealAllMines,
  getHint
} from './board.js'
import { getDailySeed, cloneBoard } from './utils.js'

function createGameStore() {
  const initialDifficulty = 'easy'
  const initialConfig = { ...DifficultyPresets[initialDifficulty] }
  
  const initialState = {
    board: createEmptyBoard(initialConfig.width, initialConfig.height),
    status: GameStatus.IDLE,
    difficulty: initialDifficulty,
    config: initialConfig,
    flagCount: 0,
    timer: 0,
    lives: MAX_LIVES,
    hintsLeft: MAX_HINTS,
    isDailyChallenge: false,
    selectedCell: { x: 0, y: 0 },
    hoveredCell: null,
    history: [],
    historyIndex: -1
  }
  
  const { subscribe, set, update } = writable(initialState)
  
  let timerInterval = null
  
  function startTimer(state) {
    stopTimer()
    timerInterval = setInterval(() => {
      update(s => ({ ...s, timer: s.timer + 1 }))
    }, 1000)
  }
  
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  }
  
  function saveToHistory(state) {
    const newHistory = state.history.slice(0, state.historyIndex + 1)
    newHistory.push(cloneBoard(state.board))
    return {
      ...state,
      history: newHistory,
      historyIndex: newHistory.length - 1
    }
  }
  
  function newGame(diff = null, isDaily = false) {
    stopTimer()
    
    update(state => {
      let newDifficulty = state.difficulty
      let newConfig = state.config
      
      if (diff) {
        newDifficulty = diff
        if (diff !== 'custom') {
          newConfig = { ...DifficultyPresets[diff] }
        }
      }
      
      const newBoard = createEmptyBoard(newConfig.width, newConfig.height)
      const initialHistory = [cloneBoard(newBoard)]
      
      return {
        ...state,
        board: newBoard,
        status: GameStatus.IDLE,
        difficulty: newDifficulty,
        config: newConfig,
        flagCount: 0,
        timer: 0,
        lives: MAX_LIVES,
        hintsLeft: MAX_HINTS,
        isDailyChallenge: isDaily,
        selectedCell: { x: 0, y: 0 },
        hoveredCell: null,
        history: initialHistory,
        historyIndex: 0
      }
    })
  }
  
  function handleFirstClick(x, y) {
    update(state => {
      const seed = state.isDailyChallenge ? getDailySeed() : null
      const boardWithMines = placeMines(state.board, state.config.mines, x, y, seed)
      const result = revealCell(boardWithMines, x, y)
      
      let newState = {
        ...state,
        board: result.board,
        status: GameStatus.PLAYING
      }
      
      newState = saveToHistory(newState)
      
      if (checkWin(result.board)) {
        stopTimer()
        newState.status = GameStatus.WON
      } else {
        setTimeout(() => startTimer(), 0)
      }
      
      return newState
    })
  }
  
  function handleCellClick(x, y) {
    const state = get({ subscribe })
    
    if (state.status === GameStatus.WON || state.status === GameStatus.LOST) {
      return
    }
    
    if (state.status === GameStatus.PAUSED) {
      return
    }
    
    if (state.status === GameStatus.IDLE) {
      handleFirstClick(x, y)
      return
    }
    
    const cell = state.board[y][x]
    
    if (cell.state === 'flagged' || cell.state === 'revealed') {
      return
    }
    
    update(s => {
      const result = revealCell(s.board, x, y)
      
      let newState = { ...s, board: result.board }
      
      if (result.hitMine) {
        const newLives = s.lives - 1
        newState.lives = newLives
        
        if (newLives <= 0) {
          stopTimer()
          newState.status = GameStatus.LOST
          newState.board = revealAllMines(result.board)
        } else {
          newState = saveToHistory(newState)
        }
      } else {
        newState = saveToHistory(newState)
        
        if (checkWin(result.board)) {
          stopTimer()
          newState.status = GameStatus.WON
        }
      }
      
      return newState
    })
  }
  
  function handleCellRightClick(x, y) {
    const state = get({ subscribe })
    
    if (state.status !== GameStatus.PLAYING) {
      return
    }
    
    update(s => {
      const result = toggleFlag(s.board, x, y)
      let newState = {
        ...s,
        board: result.board,
        flagCount: s.flagCount + result.flagChange
      }
      newState = saveToHistory(newState)
      return newState
    })
  }
  
  function handleCellDoubleClick(x, y) {
    const state = get({ subscribe })
    
    if (state.status !== GameStatus.PLAYING) {
      return
    }
    
    const cell = state.board[y][x]
    if (cell.state !== 'revealed' || cell.adjacentMines === 0) {
      return
    }
    
    update(s => {
      const result = revealAroundNumber(s.board, x, y)
      
      if (result.revealed === 0) return s
      
      let newState = { ...s, board: result.board }
      
      if (result.hitMine) {
        const newLives = s.lives - 1
        newState.lives = newLives
        
        if (newLives <= 0) {
          stopTimer()
          newState.status = GameStatus.LOST
          newState.board = revealAllMines(result.board)
        } else {
          newState = saveToHistory(newState)
        }
      } else {
        newState = saveToHistory(newState)
        
        if (checkWin(result.board)) {
          stopTimer()
          newState.status = GameStatus.WON
        }
      }
      
      return newState
    })
  }
  
  function pauseGame() {
    update(s => {
      if (s.status === GameStatus.PLAYING) {
        stopTimer()
        return { ...s, status: GameStatus.PAUSED }
      }
      return s
    })
  }
  
  function resumeGame() {
    update(s => {
      if (s.status === GameStatus.PAUSED) {
        startTimer()
        return { ...s, status: GameStatus.PLAYING }
      }
      return s
    })
  }
  
  function undo() {
    update(s => {
      if (s.historyIndex <= 0 || s.status !== GameStatus.PLAYING) return s
      
      const newIndex = s.historyIndex - 1
      const newBoard = cloneBoard(s.history[newIndex])
      
      let flags = 0
      for (const row of newBoard) {
        for (const cell of row) {
          if (cell.state === 'flagged') flags++
        }
      }
      
      return {
        ...s,
        board: newBoard,
        historyIndex: newIndex,
        flagCount: flags
      }
    })
  }
  
  function redo() {
    update(s => {
      if (s.historyIndex >= s.history.length - 1 || s.status !== GameStatus.PLAYING) return s
      
      const newIndex = s.historyIndex + 1
      const newBoard = cloneBoard(s.history[newIndex])
      
      let flags = 0
      for (const row of newBoard) {
        for (const cell of row) {
          if (cell.state === 'flagged') flags++
        }
      }
      
      return {
        ...s,
        board: newBoard,
        historyIndex: newIndex,
        flagCount: flags
      }
    })
  }
  
  function useHint() {
    const state = get({ subscribe })
    if (state.hintsLeft <= 0 || state.status !== GameStatus.PLAYING) {
      return null
    }
    
    const hint = getHint(state.board)
    if (!hint) return null
    
    update(s => {
      const newBoard = cloneBoard(s.board)
      newBoard[hint.y][hint.x].revealedByHint = true
      
      setTimeout(() => {
        update(s2 => {
          const nb = cloneBoard(s2.board)
          nb[hint.y][hint.x].revealedByHint = false
          return { ...s2, board: nb }
        })
      }, 2000)
      
      return {
        ...s,
        board: newBoard,
        hintsLeft: s.hintsLeft - 1
      }
    })
    
    return hint
  }
  
  function setCustomConfig(width, height, mines) {
    const w = Math.max(5, Math.min(50, width))
    const h = Math.max(5, Math.min(30, height))
    const maxMines = w * h - 9
    const m = Math.max(1, Math.min(maxMines, mines))
    
    update(s => ({
      ...s,
      config: { width: w, height: h, mines: m },
      difficulty: 'custom'
    }))
  }
  
  function moveSelection(dx, dy) {
    update(s => {
      const newX = Math.max(0, Math.min(s.config.width - 1, s.selectedCell.x + dx))
      const newY = Math.max(0, Math.min(s.config.height - 1, s.selectedCell.y + dy))
      return {
        ...s,
        selectedCell: { x: newX, y: newY }
      }
    })
  }
  
  function activateSelected() {
    const state = get({ subscribe })
    handleCellClick(state.selectedCell.x, state.selectedCell.y)
  }
  
  function flagSelected() {
    const state = get({ subscribe })
    handleCellRightClick(state.selectedCell.x, state.selectedCell.y)
  }
  
  function chordSelected() {
    const state = get({ subscribe })
    handleCellDoubleClick(state.selectedCell.x, state.selectedCell.y)
  }
  
  function setHoveredCell(cell) {
    update(s => ({ ...s, hoveredCell: cell }))
  }
  
  return {
    subscribe,
    newGame,
    handleCellClick,
    handleCellRightClick,
    handleCellDoubleClick,
    pauseGame,
    resumeGame,
    undo,
    redo,
    useHint,
    setCustomConfig,
    moveSelection,
    activateSelected,
    flagSelected,
    chordSelected,
    setHoveredCell
  }
}

export const game = createGameStore()
