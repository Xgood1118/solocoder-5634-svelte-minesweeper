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
  
  let activePanel = 'difficulty'
  let showModal = false
  
  $: status = $game.status
  $: isPaused = status === GameStatus.PAUSED
  $: isDaily = $game.isDailyChallenge
  $: difficulty = $game.difficulty
  
  $: difficultyName = {
    easy: '简单',
    medium: '中等',
    hard: '困难',
    custom: '自定义'
  }[difficulty] || difficulty
  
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

<div class="app {$settings.darkMode ? 'dark' : ''} theme-{$settings.theme}">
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
    background: #e0e0e0;
    color: #000;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  }
  
  .app.dark {
    background: #1a1a1a;
    color: #fff;
  }
  
  .app-header {
    text-align: center;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }
  
  .dark .app-header {
    background: linear-gradient(135deg, #1a237e 0%, #4a148c 100%);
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
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #a0a0a0;
    cursor: pointer;
    font-family: inherit;
    font-weight: bold;
    border-radius: 4px 4px 0 0;
  }
  
  .dark .panel-tab {
    background: #333;
    border-color: #555 #111 #111 #555;
    color: #ccc;
  }
  
  .panel-tab.active {
    background: #c0c0c0;
  }
  
  .dark .panel-tab.active {
    background: #444;
    color: #fff;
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
    background: #c0c0c0;
    border: 2px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    font-weight: bold;
    font-size: 14px;
  }
  
  .dark .difficulty-badge {
    background: #444;
    border-color: #666 #222 #222 #666;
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
    background: rgba(192, 192, 192, 0.95);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
  
  .dark .pause-overlay {
    background: rgba(30, 30, 30, 0.95);
  }
  
  .pause-text {
    font-size: 32px;
    font-weight: bold;
    margin-bottom: 12px;
  }
  
  .pause-hint {
    font-size: 14px;
    color: #666;
  }
  
  .dark .pause-hint {
    color: #aaa;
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
  }
  
  .dark .game-tips {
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
    color: #666;
    font-size: 13px;
  }
  
  .dark .app-footer {
    color: #888;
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
