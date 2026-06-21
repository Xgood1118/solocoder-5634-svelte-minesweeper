<script>
  import { game } from '$lib/gameStore.js'
  import { getLeaderboard } from '$lib/storage.js'
  import { formatTime } from '$lib/utils.js'
  import { DifficultyPresets } from '$lib/constants.js'
  
  let activeTab = 'easy'
  
  $: currentDifficulty = $game.difficulty
  $: leaderboard = getLeaderboard(activeTab) || []
  
  $: tabs = Object.keys(DifficultyPresets).filter(k => k !== 'custom')
</script>

<div class="leaderboard-panel">
  <h3 class="panel-title">🏆 排行榜 TOP10</h3>
  
  <div class="tabs" role="tablist">
    {#each tabs as tab}
      <button
        class="tab-btn {activeTab === tab ? 'active' : ''}"
        on:click={() => activeTab = tab}
        role="tab"
        aria-selected={activeTab === tab}
      >
        {DifficultyPresets[tab].name}
      </button>
    {/each}
  </div>
  
  <div class="leaderboard-list" role="tabpanel">
    {#if leaderboard.length === 0}
      <div class="empty-state">
        <p>暂无记录</p>
        <p class="hint">完成游戏后将记录你的成绩</p>
      </div>
    {:else}
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th scope="col">排名</th>
            <th scope="col">分数</th>
            <th scope="col">用时</th>
            <th scope="col">生命</th>
            <th scope="col">日期</th>
          </tr>
        </thead>
        <tbody>
          {#each leaderboard as entry, index}
            <tr class="rank-{index + 1}">
              <td class="rank">
                {#if index === 0}🥇
                {:else if index === 1}🥈
                {:else if index === 2}🥉
                {:else}{index + 1}
                {/if}
              </td>
              <td class="score">{entry.score}</td>
              <td class="time">{formatTime(entry.time)}</td>
              <td class="lives">
                {#each Array(3) as _, i}
                  {i < entry.lives ? '❤️' : '🖤'}
                {/each}
              </td>
              <td class="date">{entry.date}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

<style>
  .leaderboard-panel {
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
  
  .tabs {
    display: flex;
    gap: 2px;
    margin-bottom: 12px;
    border-bottom: 2px solid #7b7b7b;
  }
  
  .tab-btn {
    flex: 1;
    padding: 8px 4px;
    border: 2px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #c0c0c0;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: bold;
  }
  
  .tab-btn.active {
    background: #a0a0a0;
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
  }
  
  .leaderboard-list {
    max-height: 300px;
    overflow-y: auto;
  }
  
  .leaderboard-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  
  .leaderboard-table th,
  .leaderboard-table td {
    padding: 6px 4px;
    text-align: center;
    border-bottom: 1px solid #999;
  }
  
  .leaderboard-table th {
    background: #b0b0b0;
    font-weight: bold;
    position: sticky;
    top: 0;
  }
  
  .rank-1 td { background: #ffd70040; }
  .rank-2 td { background: #c0c0c040; }
  .rank-3 td { background: #cd7f3240; }
  
  .rank {
    font-weight: bold;
  }
  
  .score {
    font-weight: bold;
    color: #0066cc;
  }
  
  .time {
    font-family: monospace;
  }
  
  .lives {
    font-size: 12px;
  }
  
  .date {
    font-size: 11px;
    color: #666;
  }
  
  .empty-state {
    text-align: center;
    padding: 30px 20px;
    color: #666;
  }
  
  .empty-state p {
    margin: 0 0 8px 0;
  }
  
  .empty-state .hint {
    font-size: 12px;
    color: #888;
  }
</style>
