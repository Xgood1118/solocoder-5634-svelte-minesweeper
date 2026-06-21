<script>
  import { game } from '$lib/gameStore.js'
  import { GameStatus } from '$lib/constants.js'
  import { formatTime } from '$lib/utils.js'
  import { addToLeaderboard, calculateScore, recordGame } from '$lib/storage.js'
  
  export let onClose
  export let onNewGame
  
  $: status = $game.status
  $: isWin = status === GameStatus.WON
  $: isLose = status === GameStatus.LOST
  $: show = isWin || isLose
  
  $: time = $game.timer
  $: lives = $game.lives
  $: difficulty = $game.difficulty
  $: isDaily = $game.isDailyChallenge
  
  $: score = isWin ? calculateScore(time, lives) : 0
  
  let recorded = false
  let rank = null
  let leaderboard = []
  
  function handleShow() {
    if (recorded) return
    recorded = true
    
    if (isWin) {
      const entry = {
        score,
        time,
        lives,
        date: new Date().toISOString().split('T')[0]
      }
      leaderboard = addToLeaderboard(difficulty, entry)
      rank = leaderboard.findIndex(e => e.score === score && e.time === time) + 1
    }
    
    recordGame(difficulty, isWin, time, isDaily)
  }
  
  function handleClose() {
    if (onClose) onClose()
  }
  
  function handleNewGame() {
    game.newGame(difficulty, isDaily)
    recorded = false
    rank = null
    leaderboard = []
    if (onNewGame) onNewGame()
  }
  
  $: if (show) handleShow()
</script>

{#if show}
  <div 
    class="modal-overlay" 
    role="button"
    tabindex="0"
    aria-label="关闭弹窗"
    on:click={handleClose}
    on:keydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClose(); } }}
  >
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" on:click|stopPropagation on:keydown|stopPropagation>
      <div class="modal-content">
        {#if isWin}
          <div class="result win">
            <div class="result-icon">🎉</div>
            <h2 id="modal-title" class="result-title">恭喜获胜！</h2>
            
            <div class="stats-box">
              <div class="stat">
                <span class="stat-label">用时</span>
                <span class="stat-value">{formatTime(time)}</span>
              </div>
              <div class="stat">
                <span class="stat-label">剩余生命</span>
                <span class="stat-value">{lives} ❤️</span>
              </div>
              <div class="stat score-stat">
                <span class="stat-label">得分</span>
                <span class="stat-value score">{score}</span>
              </div>
            </div>
            
            {#if rank && rank <= 10}
              <div class="rank-badge">
                🏆 排行榜第 {rank} 名！
              </div>
            {/if}
          </div>
        {:else}
          <div class="result lose">
            <div class="result-icon">💥</div>
            <h2 id="modal-title" class="result-title">游戏结束</h2>
            <p class="lose-text">很遗憾，你踩到了所有地雷...</p>
            
            <div class="stats-box">
              <div class="stat">
                <span class="stat-label">用时</span>
                <span class="stat-value">{formatTime(time)}</span>
              </div>
              <div class="stat">
                <span class="stat-label">难度</span>
                <span class="stat-value">
                  {difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : difficulty === 'hard' ? '困难' : '自定义'}
                </span>
              </div>
            </div>
          </div>
        {/if}
        
        <div class="modal-actions">
          <button class="btn primary" on:click={handleNewGame}>
            🔄 再来一局
          </button>
          <button class="btn secondary" on:click={handleClose}>
            查看棋盘
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.2s ease;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  .modal {
    background: #c0c0c0;
    border: 3px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    padding: 0;
    max-width: 400px;
    width: 90%;
    animation: slideUp 0.3s ease;
  }
  
  @keyframes slideUp {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
  
  .modal-content {
    padding: 24px;
    text-align: center;
  }
  
  .result-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }
  
  .result-title {
    margin: 0 0 16px 0;
    font-size: 28px;
  }
  
  .win .result-title {
    color: #4CAF50;
  }
  
  .lose .result-title {
    color: #f44336;
  }
  
  .lose-text {
    color: #666;
    margin: 0 0 20px 0;
  }
  
  .stats-box {
    display: flex;
    justify-content: center;
    gap: 24px;
    margin: 20px 0;
    padding: 16px;
    background: #d0d0d0;
    border: 2px inset #7b7b7b;
  }
  
  .stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .stat-label {
    font-size: 12px;
    color: #666;
  }
  
  .stat-value {
    font-size: 18px;
    font-weight: bold;
  }
  
  .score-stat .stat-value {
    font-size: 24px;
    color: #ff9800;
  }
  
  .rank-badge {
    display: inline-block;
    background: linear-gradient(135deg, #ffd700, #ffb800);
    color: #5d4e00;
    padding: 8px 16px;
    border-radius: 20px;
    font-weight: bold;
    margin-top: 8px;
  }
  
  .modal-actions {
    display: flex;
    gap: 12px;
    margin-top: 20px;
  }
  
  .btn {
    flex: 1;
    padding: 12px 20px;
    font-size: 16px;
    font-weight: bold;
    border: 2px solid;
    cursor: pointer;
    font-family: inherit;
  }
  
  .btn.primary {
    background: #4CAF50;
    color: white;
    border-color: #81c784 #2e7d32 #2e7d32 #81c784;
  }
  
  .btn.primary:active {
    border-color: #2e7d32 #81c784 #81c784 #2e7d32;
  }
  
  .btn.secondary {
    background: #c0c0c0;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
  }
  
  .btn.secondary:active {
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
  }
</style>
