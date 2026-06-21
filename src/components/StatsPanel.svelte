<script>
  import { getStats } from '$lib/storage.js'
  import { formatTime } from '$lib/utils.js'
  
  let stats = getStats()
  
  function refreshStats() {
    stats = getStats()
  }
  
  $: winRate = stats.gamesPlayed > 0 
    ? ((stats.gamesWon / stats.gamesPlayed) * 100).toFixed(1) 
    : '0.0'
    
  $: avgTime = stats.gamesWon > 0 
    ? Math.round(stats.totalTime / stats.gamesWon) 
    : 0
  
  $: recentGames = stats.dailyHistory.slice(-7).reverse()
</script>

<div class="stats-panel">
  <h3 class="panel-title">📊 游戏统计</h3>
  
  <div class="stats-grid">
    <div class="stat-item">
      <div class="stat-value">{stats.gamesPlayed}</div>
      <div class="stat-label">总游戏数</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">{stats.gamesWon}</div>
      <div class="stat-label">胜利次数</div>
    </div>
    <div class="stat-item win-rate">
      <div class="stat-value">{winRate}%</div>
      <div class="stat-label">胜率</div>
    </div>
    <div class="stat-item">
      <div class="stat-value">{formatTime(avgTime)}</div>
      <div class="stat-label">平均用时</div>
    </div>
  </div>
  
  {#if Object.keys(stats.byDifficulty).length > 0}
    <div class="difficulty-stats">
      <h4 class="section-title">各难度统计</h4>
      {#each Object.entries(stats.byDifficulty) as [diff, data]}
        <div class="diff-stat-row">
          <span class="diff-name">{diff === 'easy' ? '简单' : diff === 'medium' ? '中等' : diff === 'hard' ? '困难' : '自定义'}</span>
          <span class="diff-info">
            {data.gamesWon}/{data.gamesPlayed} 胜
            {#if data.bestTime !== null}
              · 最佳 {formatTime(data.bestTime)}
            {/if}
          </span>
        </div>
      {/each}
    </div>
  {/if}
  
  {#if recentGames.length > 0}
    <div class="recent-stats">
      <h4 class="section-title">最近 7 天</h4>
      <div class="chart">
        {#each recentGames as day}
          <div class="chart-bar">
            <div 
              class="bar-fill"
              style="height: {day.gamesPlayed > 0 ? (day.gamesWon / day.gamesPlayed) * 100 : 0}%;"
              title={`${day.date}: ${day.gamesWon}/${day.gamesPlayed} 胜`}
            ></div>
          </div>
        {/each}
      </div>
      <div class="chart-labels">
        {#each recentGames as day}
          <span class="chart-label">{day.date.slice(5)}</span>
        {/each}
      </div>
    </div>
  {/if}
  
  <button class="refresh-btn" on:click={refreshStats}>
    🔄 刷新统计
  </button>
</div>

<style>
  .stats-panel {
    padding: 16px;
    background: #c0c0c0;
    border: 3px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    margin-bottom: 16px;
  }
  
  .panel-title {
    margin: 0 0 12px 0;
    font-size: 16px;
    font-weight: bold;
  }
  
  .section-title {
    margin: 0 0 8px 0;
    font-size: 13px;
    font-weight: bold;
    color: #333;
  }
  
  .stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 16px;
  }
  
  .stat-item {
    background: #d0d0d0;
    border: 2px inset #7b7b7b;
    padding: 10px;
    text-align: center;
  }
  
  .stat-value {
    font-size: 20px;
    font-weight: bold;
    color: #333;
  }
  
  .stat-label {
    font-size: 12px;
    color: #666;
    margin-top: 4px;
  }
  
  .win-rate .stat-value {
    color: #4CAF50;
  }
  
  .difficulty-stats {
    margin-bottom: 16px;
  }
  
  .diff-stat-row {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    border-bottom: 1px solid #999;
    font-size: 13px;
  }
  
  .diff-name {
    font-weight: bold;
  }
  
  .diff-info {
    color: #555;
  }
  
  .recent-stats {
    margin-bottom: 16px;
  }
  
  .chart {
    display: flex;
    align-items: flex-end;
    height: 80px;
    gap: 4px;
    margin-bottom: 4px;
  }
  
  .chart-bar {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: flex-end;
  }
  
  .bar-fill {
    width: 100%;
    background: linear-gradient(to top, #4CAF50, #81c784);
    min-height: 2px;
    transition: height 0.3s;
  }
  
  .chart-labels {
    display: flex;
    gap: 4px;
  }
  
  .chart-label {
    flex: 1;
    text-align: center;
    font-size: 10px;
    color: #666;
  }
  
  .refresh-btn {
    width: 100%;
    padding: 8px;
    border: 2px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #c0c0c0;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
  }
  
  .refresh-btn:active {
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
  }
</style>
