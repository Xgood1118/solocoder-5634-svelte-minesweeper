<script>
  import { game } from '$lib/gameStore.js'
  import { DifficultyPresets } from '$lib/constants.js'
  import { formatUTCDate } from '$lib/utils.js'
  
  let showCustom = false
  let customWidth = 16
  let customHeight = 16
  let customMines = 40
  
  $: currentDifficulty = $game.difficulty
  $: isDaily = $game.isDailyChallenge
  $: utcDate = formatUTCDate()
  
  function selectDifficulty(key) {
    game.newGame(key, false)
    showCustom = key === 'custom'
  }
  
  function startDailyChallenge() {
    game.newGame('medium', true)
  }
  
  function applyCustom() {
    game.setCustomConfig(customWidth, customHeight, customMines)
    game.newGame('custom', false)
  }
</script>

<div class="difficulty-panel">
  <h3 class="panel-title">难度选择</h3>
  
  <div class="difficulty-buttons">
    {#each Object.entries(DifficultyPresets) as [key, preset]}
      {#if key !== 'custom'}
        <button
          class="diff-btn {currentDifficulty === key && !isDaily ? 'active' : ''}"
          on:click={() => selectDifficulty(key)}
          aria-pressed={currentDifficulty === key && !isDaily}
        >
          <span class="diff-name">{preset.name}</span>
          <span class="diff-desc">{preset.width}×{preset.height} / {preset.mines}雷</span>
        </button>
      {/if}
    {/each}
    
    <button
      class="diff-btn {currentDifficulty === 'custom' ? 'active' : ''}"
      on:click={() => showCustom = !showCustom}
      aria-expanded={showCustom}
    >
      <span class="diff-name">自定义</span>
      <span class="diff-desc">自定义宽高雷数</span>
    </button>
  </div>
  
  {#if showCustom}
    <div class="custom-settings">
      <div class="custom-input">
        <label for="custom-width">宽度:</label>
        <input 
          id="custom-width"
          type="number" 
          bind:value={customWidth} 
          min="5" 
          max="50"
        />
      </div>
      <div class="custom-input">
        <label for="custom-height">高度:</label>
        <input 
          id="custom-height"
          type="number" 
          bind:value={customHeight} 
          min="5" 
          max="30"
        />
      </div>
      <div class="custom-input">
        <label for="custom-mines">雷数:</label>
        <input 
          id="custom-mines"
          type="number" 
          bind:value={customMines} 
          min="1" 
          max={customWidth * customHeight - 9}
        />
      </div>
      <button class="apply-btn" on:click={applyCustom}>
        应用
      </button>
    </div>
  {/if}
  
  <button 
    class="daily-btn {isDaily ? 'active' : ''}"
    on:click={startDailyChallenge}
    aria-pressed={isDaily}
  >
    <span class="daily-icon">📅</span>
    <div class="daily-info">
      <span class="daily-text">每日挑战</span>
      <span class="daily-desc">全球同一题 · {utcDate}</span>
    </div>
  </button>
</div>

<style>
  .difficulty-panel {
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
    color: #000;
  }
  
  .difficulty-buttons {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
  }
  
  .diff-btn {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 10px 16px;
    border: 2px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #c0c0c0;
    cursor: pointer;
    font-family: inherit;
    text-align: left;
  }
  
  .diff-btn:hover {
    background: #d0d0d0;
  }
  
  .diff-btn.active {
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
    background: #a0a0a0;
  }
  
  .diff-name {
    font-weight: bold;
    font-size: 14px;
  }
  
  .diff-desc {
    font-size: 12px;
    color: #555;
    margin-top: 2px;
  }
  
  .custom-settings {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding: 12px;
    background: #d0d0d0;
    border: 2px inset #7b7b7b;
    margin-bottom: 12px;
  }
  
  .custom-input {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .custom-input label {
    font-size: 12px;
    font-weight: bold;
  }
  
  .custom-input input {
    padding: 4px 8px;
    border: 2px inset #7b7b7b;
    font-family: inherit;
    font-size: 14px;
  }
  
  .apply-btn {
    grid-column: 1 / -1;
    padding: 8px;
    background: #4CAF50;
    color: white;
    border: 2px solid;
    border-color: #81c784 #2e7d32 #2e7d32 #81c784;
    cursor: pointer;
    font-weight: bold;
    font-family: inherit;
  }
  
  .daily-btn {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: 2px solid;
    border-color: #9fa8da #4527a0 #4527a0 #9fa8da;
    cursor: pointer;
    font-family: inherit;
    font-weight: bold;
  }
  
  .daily-btn.active {
    border-color: #4527a0 #9fa8da #9fa8da #4527a0;
  }
  
  .daily-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    text-align: left;
  }
  
  .daily-icon {
    font-size: 24px;
  }
  
  .daily-text {
    font-weight: bold;
  }
  
  .daily-desc {
    font-size: 11px;
    opacity: 0.9;
    font-weight: normal;
  }
</style>
