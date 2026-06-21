<script>
  import { game } from '$lib/gameStore.js'
  import { settings } from '$lib/settingsStore.js'
  import { GameStatus } from '$lib/constants.js'
  import GameHeader from '$components/GameHeader.svelte'
  import Board from '$components/Board.svelte'
  import DifficultyPanel from '$components/DifficultyPanel.svelte'
  import SettingsPanel from '$components/SettingsPanel.svelte'
  import Leaderboard from '$components/Leaderboard.svelte'
  import StatsPanel from '$components/StatsPanel.svelte'
  import GameOverModal from '$components/GameOverModal.svelte'
  import { onMount } from 'svelte'
  
  let activePanel = 'difficulty'
  let showModal = false
  
  $: status = $game.status
  $: isPaused = status === GameStatus.PAUSED
  $: isDaily = $game.isDailyChallenge
  $: difficulty = $game.difficulty
  $: darkMode = $settings.darkMode
  $: theme = $settings.theme
  
  $: difficultyName = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
    custom: '自定义'
  }[difficulty] || difficulty
  
  $: {
    const html = document.documentElement
    const body = document.body
    
    if (darkMode) {
      html.classList.add('dark')
      body.classList.add('dark')
    } else {
      html.classList.remove('dark')
      body.classList.remove('dark')
    }
    
    html.classList.remove('theme-classic', 'theme-modern')
    body.classList.remove('theme-classic', 'theme-modern')
    html.classList.add(`theme-${theme}`)
    body.classList.add(`theme-${theme}`)
  }
  
  onMount(() => {
    // 确保初始主题正确应用
    document.documentElement.classList.toggle('dark', darkMode)
    document.body.classList.toggle('dark', darkMode)
    document.documentElement.classList.add(`theme-${theme}`)
    document.body.classList.add(`theme-${theme}`)
  })
  
  function handleModalClose() {
    showModal = false
  }
  
  function handleNewGame() {
    showModal = false
  }
  
  $: if (status === GameStatus.WON || status === GameStatus.LOST) {
    showModal = true
  }
</script>

<div class="app">
  <header class="app-header">
    <h1 class="app-title">💣 扫雷 Minesweeper</h1>
    <p class="app-subtitle">经典玩法 · 现代体验</p>
  </header>
  
  <main class="main-content">
    <aside class="sidebar">
      <div class="panel-tabs" role="tablist">
        <button 
          class="panel-tab {activePanel === 'difficulty' ? 'active' : ''}"
          on:click={() => activePanel = 'difficulty'}
          role="tab"
          aria-selected={activePanel === 'difficulty'}
        >
          🎮 难度
        </button>
        <button 
          class="panel-tab {activePanel === 'leaderboard' ? 'active' : ''}"
          on:click={() => activePanel = 'leaderboard'}
          role="tab"
          aria-selected={activePanel === 'leaderboard'}
        >
          🏆 排行
        </button>
        <button 
          class="panel-tab {activePanel === 'stats' ? 'active' : ''}"
          on:click={() => activePanel = 'stats'}
          role="tab"
          aria-selected={activePanel === 'stats'}
        >
          📊 统计
        </button>
        <button 
          class="panel-tab {activePanel === 'settings' ? 'active' : ''}"
          on:click={() => activePanel = 'settings'}
          role="tab"
          aria-selected={activePanel === 'settings'}
        >
          ⚙️ 设置
        </button>
      </div>
      
      <div class="panel-content">
        {#if activePanel === 'difficulty'}
          <DifficultyPanel />
        {:else if activePanel === 'leaderboard'}
          <Leaderboard />
        {:else if activePanel === 'stats'}
          <StatsPanel />
        {:else if activePanel === 'settings'}
          <SettingsPanel />
        {/if}
      </div>
    </aside>
    
    <section class="game-area">
      <div class="game-info">
        <span class="difficulty-badge">
          {isDaily ? '📅 每日挑战' : `🎯 ${difficultyName}`}
        </span>
      </div>
      
      <div class="game-wrapper">
        <GameHeader />
        
        <div class="board-wrapper">
          <Board />
          
          {#if isPaused}
            <div class="pause-overlay" aria-hidden="true">
              <div class="pause-text">⏸️ 已暂停</div>
              <div class="pause-hint">点击"继续"按钮恢复游戏</div>
            </div>
          {/if}
        </div>
      </div>
      
      <div class="game-tips" aria-label="游戏提示">
        <p>💡 <strong>操作提示：</strong>左键点开 · 右键插旗 · 双击数字快速开格 · 可撤销不影响计分</p>
      </div>
    </section>
  </main>
  
  <footer class="app-footer">
    <p>🎮 方向键移动 · 空格确认 · F 插旗 · C 双击加速</p>
  </footer>
  
  <GameOverModal onClose={handleModalClose} onNewGame={handleNewGame} />
</div>

<style>
  .app {
    min-height: 100vh;
    background: var(--bg-primary);
    color: var(--text-primary);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    transition: background-color 0.3s ease, color 0.3s ease;
  }
  
  .app-header {
    text-align: center;
    padding: 20px;
    background: var(--header-gradient);
    color: var(--header-text);
  }
  
  .app-title {
    margin: 0;
    font-size: 32px;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
  }
  
  .app-subtitle {
    margin: 8px 0 0 0;
    opacity: 0.9;
    font-size: 14px;
  }
  
  .main-content {
    display: flex;
    gap: 20px;
    padding: 20px;
    max-width: 1400px;
    margin: 0 auto;
    align-items: flex-start;
  }
  
  .sidebar {
    width: 280px;
    flex-shrink: 0;
  }
  
  .panel-tabs {
    display: flex;
    gap: 2px;
    margin-bottom: 0;
  }
  
  .panel-tab {
    flex: 1;
    padding: 10px 4px;
    font-size: 12px;
    border: 2px solid;
    border-bottom: none;
    border-color: var(--border-light) var(--border-dark) var(--border-dark) var(--border-light);
    background: var(--bg-tertiary);
    cursor: pointer;
    font-family: inherit;
    font-weight: bold;
    border-radius: 4px 4px 0 0;
    color: var(--text-primary);
    transition: background-color 0.2s, color 0.2s;
  }
  
  .panel-tab.active {
    background: var(--bg-secondary);
  }
  
  .panel-content {
    min-height: 400px;
  }
  
  .game-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  
  .game-info {
    margin-bottom: 12px;
  }
  
  .difficulty-badge {
    display: inline-block;
    padding: 6px 16px;
    background: var(--bg-secondary);
    border: 2px solid;
    border-color: var(--border-light) var(--border-dark) var(--border-dark) var(--border-light);
    font-weight: bold;
    font-size: 14px;
    color: var(--text-primary);
    transition: background-color 0.2s, color 0.2s;
  }
  
  .game-wrapper {
    position: relative;
  }
  
  .board-wrapper {
    position: relative;
  }
  
  .pause-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--bg-secondary);
    opacity: 0.95;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
  
  .pause-text {
    font-size: 32px;
    font-weight: bold;
    margin-bottom: 12px;
  }
  
  .pause-hint {
    font-size: 14px;
    color: var(--text-muted);
  }
  
  .game-tips {
    margin-top: 16px;
    padding: 12px 20px;
    background: #ffffd0;
    border: 2px solid #e6c200;
    border-radius: 8px;
    font-size: 13px;
    max-width: 500px;
    text-align: center;
    color: #000;
  }
  
  :global(.dark) .game-tips {
    background: #3e3b00;
    border-color: #7c7400;
    color: #e6c200;
  }
  
  .game-tips p {
    margin: 0;
  }
  
  .app-footer {
    text-align: center;
    padding: 20px;
    color: var(--text-muted);
    font-size: 13px;
  }
  
  .app-footer p {
    margin: 0;
  }
  
  @media (max-width: 900px) {
    .main-content {
      flex-direction: column;
      padding: 12px;
    }
    
    .sidebar {
      width: 100%;
      order: 2;
    }
    
    .game-area {
      order: 1;
      width: 100%;
    }
    
    .app-title {
      font-size: 24px;
    }
  }
  
  @media (max-width: 600px) {
    .game-tips {
      font-size: 12px;
      padding: 10px 12px;
    }
  }
</style>
