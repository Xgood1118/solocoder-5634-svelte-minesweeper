const STORAGE_KEYS = {
  LEADERBOARD: 'minesweeper_leaderboard',
  STATS: 'minesweeper_stats',
  SETTINGS: 'minesweeper_settings'
}

function safeGet(key, defaultValue) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : defaultValue
  } catch (e) {
    return defaultValue
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Failed to save to localStorage:', e)
  }
}

export function getLeaderboard(difficulty) {
  const all = safeGet(STORAGE_KEYS.LEADERBOARD, {})
  return all[difficulty] || []
}

export function addToLeaderboard(difficulty, entry) {
  const all = safeGet(STORAGE_KEYS.LEADERBOARD, {})
  const list = all[difficulty] || []
  
  list.push(entry)
  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.time - b.time
  })
  
  all[difficulty] = list.slice(0, 10)
  safeSet(STORAGE_KEYS.LEADERBOARD, all)
  
  return all[difficulty]
}

export function calculateScore(time, lives) {
  const baseScore = 10000
  const timePenalty = time * 10
  const lifeBonus = lives * 500
  return Math.max(100, baseScore - timePenalty + lifeBonus)
}

export function getStats() {
  return safeGet(STORAGE_KEYS.STATS, {
    gamesPlayed: 0,
    gamesWon: 0,
    totalTime: 0,
    byDifficulty: {},
    dailyHistory: [],
    weeklyHistory: [],
    monthlyHistory: []
  })
}

export function recordGame(difficulty, won, time, isDaily = false) {
  const stats = getStats()
  
  stats.gamesPlayed++
  if (won) {
    stats.gamesWon++
    stats.totalTime += time
  }
  
  if (!stats.byDifficulty[difficulty]) {
    stats.byDifficulty[difficulty] = {
      gamesPlayed: 0,
      gamesWon: 0,
      totalTime: 0,
      bestTime: null
    }
  }
  
  const diffStats = stats.byDifficulty[difficulty]
  diffStats.gamesPlayed++
  if (won) {
    diffStats.gamesWon++
    diffStats.totalTime += time
    if (diffStats.bestTime === null || time < diffStats.bestTime) {
      diffStats.bestTime = time
    }
  }
  
  const today = new Date().toISOString().split('T')[0]
  const dayEntry = stats.dailyHistory.find(d => d.date === today)
  if (dayEntry) {
    dayEntry.gamesPlayed++
    if (won) dayEntry.gamesWon++
  } else {
    stats.dailyHistory.push({
      date: today,
      gamesPlayed: 1,
      gamesWon: won ? 1 : 0
    })
  }
  
  if (stats.dailyHistory.length > 90) {
    stats.dailyHistory = stats.dailyHistory.slice(-90)
  }
  
  safeSet(STORAGE_KEYS.STATS, stats)
  return stats
}

export function getSettings() {
  return safeGet(STORAGE_KEYS.SETTINGS, {
    theme: 'modern',
    darkMode: false,
    soundEnabled: true,
    questionMarks: true,
    hoverHighlight: true
  })
}

export function saveSettings(settings) {
  safeSet(STORAGE_KEYS.SETTINGS, settings)
}
