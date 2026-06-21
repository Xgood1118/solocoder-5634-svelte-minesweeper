<script>
  import { game } from '$lib/gameStore.js'
  import { formatTime } from '$lib/utils.js'
  import { GameStatus } from '$lib/constants.js'
  
  $: timerValue = $game.timer
  $: flagCount = $game.flagCount
  $: mines = $game.config.mines
  $: lives = $game.lives
  $: status = $game.status
  $: hintsLeft = $game.hintsLeft
  
  function handleNewGame() {
    game.newGame()
  }
  
  function handlePause() {
    if (status === GameStatus.PLAYING) {
      game.pauseGame()
    } else if (status === GameStatus.PAUSED) {
      game.resumeGame()
    }
  }
  
  function handleUndo() {
    game.undo()
  }
  
  function handleRedo() {
    game.redo()
  }
  
  function handleHint() {
    game.useHint()
  }
  
  $: canUndo = $game.historyIndex > 0 && status === GameStatus.PLAYING
  $: canRedo = $game.historyIndex < $game.history.length - 1 && status === GameStatus.PLAYING
  
  $: remainingMines = mines - flagCount
  
  $: statusEmoji = {
    [GameStatus.IDLE]: '😊',
    [GameStatus.PLAYING]: '😐',
    [GameStatus.WON]: '😎',
    [GameStatus.LOST]: '😵',
    [GameStatus.PAUSED]: '😴'
  }[status] || '😊'
</script>

<div class="game-header">
  <div class="info-panel">
    <div class="counter mines-counter" aria-label="剩余地雷数">
      <span class="counter-icon">💣</span>
      <span class="counter-value">{String(remainingMines).padStart(3, '0')}</span>
    </div>
    
    <button 
      class="reset-button"
      on:click={handleNewGame}
      aria-label="重新开始游戏"
    >
      <span class="face">{statusEmoji}</span>
    </button>
    
    <div class="counter timer-counter" aria-label="游戏时间">
      <span class="counter-icon">⏱️</span>
      <span class="counter-value">{formatTime(timerValue)}</span>
    </div>
  </div>
  
  <div class="status-bar">
    <div class="lives" aria-label="剩余生命">
      {#each Array(3) as _, i}
        <span class="life {i < lives ? 'active' : 'lost'}">
          {i < lives ? '❤️' : '🖤'}
        </span>
      {/each}
    </div>
    
    <div class="hints" aria-label="剩余提示次数">
      <span class="hint-icon">💡</span>
      <span>{hintsLeft}</span>
    </div>
  </div>
  
  <div class="control-buttons">
    <button 
      class="ctrl-btn"
      on:click={handlePause}
      disabled={status !== GameStatus.PLAYING && status !== GameStatus.PAUSED}
      aria-label={status === GameStatus.PAUSED ? '继续游戏' : '暂停游戏'}
    >
      {status === GameStatus.PAUSED ? '▶️ 继续' : '⏸️ 暂停'}
    </button>
    
    <button 
      class="ctrl-btn"
      on:click={handleUndo}
      disabled={!canUndo}
      aria-label="撤销"
    >
      ↩️ 撤销
    </button>
    
    <button 
      class="ctrl-btn"
      on:click={handleRedo}
      disabled={!canRedo}
      aria-label="重做"
    >
      ↪️ 重做
    </button>
    
    <button 
      class="ctrl-btn hint-btn"
      on:click={handleHint}
      disabled={hintsLeft <= 0 || status !== GameStatus.PLAYING}
      aria-label="使用提示"
    >
      💡 提示
    </button>
  </div>
</div>

<style>
  .game-header {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    background: #c0c0c0;
    border: 3px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    margin-bottom: 16px;
  }
  
  .info-panel {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .counter {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #000;
    color: #ff0000;
    font-family: 'Courier New', monospace;
    font-size: 24px;
    font-weight: bold;
    padding: 4px 12px;
    border: 2px inset #7b7b7b;
    min-width: 80px;
    justify-content: center;
  }
  
  .counter-icon {
    font-size: 20px;
  }
  
  .counter-value {
    letter-spacing: 2px;
  }
  
  .reset-button {
    width: 44px;
    height: 44px;
    font-size: 28px;
    border: 3px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #c0c0c0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }
  
  .reset-button:active {
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
  }
  
  .face {
    line-height: 1;
  }
  
  .status-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
  }
  
  .lives {
    display: flex;
    gap: 4px;
  }
  
  .life {
    font-size: 18px;
    opacity: 1;
    transition: opacity 0.3s;
  }
  
  .life.lost {
    opacity: 0.3;
  }
  
  .hints {
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: bold;
  }
  
  .hint-icon {
    font-size: 18px;
  }
  
  .control-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .ctrl-btn {
    padding: 8px 16px;
    font-size: 14px;
    border: 2px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #c0c0c0;
    cursor: pointer;
    font-family: inherit;
  }
  
  .ctrl-btn:active:not(:disabled) {
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
  }
  
  .ctrl-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  .hint-btn {
    background: #ffffa0;
  }
  
  @media (max-width: 600px) {
    .game-header {
      padding: 10px;
      gap: 8px;
    }
    
    .counter {
      font-size: 18px;
      padding: 2px 8px;
      min-width: 60px;
    }
    
    .reset-button {
      width: 36px;
      height: 36px;
      font-size: 22px;
    }
    
    .control-buttons {
      gap: 4px;
    }
    
    .ctrl-btn {
      padding: 6px 10px;
      font-size: 12px;
    }
  }
</style>
