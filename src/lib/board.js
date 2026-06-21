import { CellState } from './constants.js'
import { getNeighbors, seededRandom, cloneBoard } from './utils.js'

export function createEmptyBoard(width, height) {
  const board = []
  for (let y = 0; y < height; y++) {
    const row = []
    for (let x = 0; x < width; x++) {
      row.push({
        x,
        y,
        isMine: false,
        adjacentMines: 0,
        state: CellState.HIDDEN,
        revealedByHint: false
      })
    }
    board.push(row)
  }
  return board
}

export function placeMines(board, mineCount, safeX, safeY, seed = null) {
  const width = board[0].length
  const height = board.length
  const newBoard = cloneBoard(board)
  
  const safeZone = new Set()
  safeZone.add(`${safeX},${safeY}`)
  getNeighbors(safeX, safeY, width, height).forEach(n => {
    safeZone.add(`${n.x},${n.y}`)
  })
  
  const availablePositions = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!safeZone.has(`${x},${y}`)) {
        availablePositions.push({ x, y })
      }
    }
  }
  
  const actualMineCount = Math.min(mineCount, availablePositions.length)
  const random = seed ? seededRandom(seed) : Math.random
  
  for (let i = 0; i < actualMineCount; i++) {
    const idx = Math.floor(random() * availablePositions.length)
    const pos = availablePositions.splice(idx, 1)[0]
    newBoard[pos.y][pos.x].isMine = true
  }
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!newBoard[y][x].isMine) {
        const neighbors = getNeighbors(x, y, width, height)
        newBoard[y][x].adjacentMines = neighbors.filter(n => newBoard[n.y][n.x].isMine).length
      }
    }
  }
  
  return newBoard
}

export function revealCell(board, x, y) {
  const width = board[0].length
  const height = board.length
  const newBoard = cloneBoard(board)
  const cell = newBoard[y][x]
  
  if (cell.state !== CellState.HIDDEN && cell.state !== CellState.QUESTIONED) {
    return { board: newBoard, revealed: 0 }
  }
  
  let revealed = 0
  
  if (cell.isMine) {
    cell.state = CellState.REVEALED
    return { board: newBoard, revealed: 1, hitMine: true }
  }
  
  const queue = [{ x, y }]
  const visited = new Set()
  visited.add(`${x},${y}`)
  
  while (queue.length > 0) {
    const { x: cx, y: cy } = queue.shift()
    const c = newBoard[cy][cx]
    
    if (c.state === CellState.REVEALED) continue
    
    c.state = CellState.REVEALED
    revealed++
    
    if (c.adjacentMines === 0) {
      const neighbors = getNeighbors(cx, cy, width, height)
      for (const n of neighbors) {
        const key = `${n.x},${n.y}`
        if (!visited.has(key)) {
          visited.add(key)
          const nc = newBoard[n.y][n.x]
          if (nc.state === CellState.HIDDEN || nc.state === CellState.QUESTIONED) {
            if (!nc.isMine) {
              queue.push({ x: n.x, y: n.y })
            }
          }
        }
      }
    }
  }
  
  return { board: newBoard, revealed }
}

export function revealAroundNumber(board, x, y) {
  const width = board[0].length
  const height = board.length
  const cell = board[y][x]
  
  if (cell.state !== CellState.REVEALED || cell.adjacentMines === 0) {
    return { board, revealed: 0, hitMine: false }
  }
  
  const neighbors = getNeighbors(x, y, width, height)
  const flagCount = neighbors.filter(n => board[n.y][n.x].state === CellState.FLAGGED).length
  
  if (flagCount !== cell.adjacentMines) {
    return { board, revealed: 0, hitMine: false }
  }
  
  let newBoard = cloneBoard(board)
  let totalRevealed = 0
  let hitMine = false
  
  for (const n of neighbors) {
    const nc = newBoard[n.y][n.x]
    if (nc.state === CellState.HIDDEN || nc.state === CellState.QUESTIONED) {
      const result = revealCell(newBoard, n.x, n.y)
      newBoard = result.board
      totalRevealed += result.revealed
      if (result.hitMine) {
        hitMine = true
      }
    }
  }
  
  return { board: newBoard, revealed: totalRevealed, hitMine }
}

export function toggleFlag(board, x, y) {
  const newBoard = cloneBoard(board)
  const cell = newBoard[y][x]
  
  if (cell.state === CellState.REVEALED) {
    return { board: newBoard, flagChange: 0 }
  }
  
  let flagChange = 0
  
  if (cell.state === CellState.HIDDEN) {
    cell.state = CellState.FLAGGED
    flagChange = 1
  } else if (cell.state === CellState.FLAGGED) {
    cell.state = CellState.QUESTIONED
    flagChange = -1
  } else {
    cell.state = CellState.HIDDEN
  }
  
  return { board: newBoard, flagChange }
}

export function checkWin(board) {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && cell.state !== CellState.REVEALED) {
        return false
      }
    }
  }
  return true
}

export function revealAllMines(board) {
  const newBoard = cloneBoard(board)
  for (const row of newBoard) {
    for (const cell of row) {
      if (cell.isMine && cell.state !== CellState.FLAGGED) {
        cell.state = CellState.REVEALED
      }
    }
  }
  return newBoard
}

export function getHint(board) {
  const safeCells = []
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && cell.state === CellState.HIDDEN) {
        safeCells.push(cell)
      }
    }
  }
  
  if (safeCells.length === 0) return null
  
  const idx = Math.floor(Math.random() * safeCells.length)
  return { x: safeCells[idx].x, y: safeCells[idx].y }
}
