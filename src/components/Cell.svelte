<script>
  import { game } from '$lib/gameStore.js'
  import { settings } from '$lib/settingsStore.js'
  import { CellState, GameStatus } from '$lib/constants.js'
  
  export let cell
  export let isSelected = false
  export let isHighlighted = false
  
  let isPressed = false
  let longPressTimer = null
  
  function handleClick() {
    game.handleCellClick(cell.x, cell.y)
  }
  
  function handleContextMenu(e) {
    e.preventDefault()
    game.handleCellRightClick(cell.x, cell.y)
  }
  
  function handleDoubleClick() {
    game.handleCellDoubleClick(cell.x, cell.y)
  }
  
  function handleMouseDown() {
    isPressed = true
  }
  
  function handleMouseUp() {
    isPressed = false
  }
  
  function handleMouseLeave() {
    isPressed = false
  }
  
  function handleTouchStart(e) {
    isPressed = true
    longPressTimer = setTimeout(() => {
      game.handleCellRightClick(cell.x, cell.y)
      isPressed = false
      if (navigator.vibrate) navigator.vibrate(50)
    }, 500)
  }
  
  function handleTouchEnd(e) {
    isPressed = false
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      longPressTimer = null
    }
  }
  
  function handleMouseEnter() {
    game.setHoveredCell({ x: cell.x, y: cell.y })
  }
  
  function handleMouseLeaveCell() {
    game.setHoveredCell(null)
  }
  
  $: {
    numberClass = cell.state === CellState.REVEALED && cell.adjacentMines > 0 
      ? `num-${cell.adjacentMines}` 
      : ''
      
    isRevealed = cell.state === CellState.REVEALED
    isFlagged = cell.state === CellState.FLAGGED
    isQuestioned = cell.state === CellState.QUESTIONED
    isMine = cell.isMine && isRevealed
    
    if (isFlagged) ariaLabel = '旗帜标记，右键可取消'
    else if (isQuestioned) ariaLabel = '疑问标记，右键可切换'
    else if (isRevealed && isMine) ariaLabel = '地雷，游戏结束'
    else if (isRevealed && cell.adjacentMines > 0) ariaLabel = `已打开，周围有 ${cell.adjacentMines} 颗雷`
    else if (isRevealed) ariaLabel = '已打开的空白格，无雷'
    else ariaLabel = `第 ${cell.y + 1} 行第 ${cell.x + 1} 列，未打开的格子`
  }
  
  let numberClass = ''
  let isRevealed = false
  let isFlagged = false
  let isQuestioned = false
  let isMine = false
  let ariaLabel = '未打开的格子'
</script>

<button
  class="cell {numberClass}"
  class:revealed={isRevealed}
  class:flagged={isFlagged}
  class:questioned={isQuestioned}
  class:mine={isMine}
  class:pressed={isPressed && !isRevealed}
  class:selected={isSelected}
  class:highlighted={isHighlighted}
  class:hint-glow={cell.revealedByHint}
  on:click={handleClick}
  on:contextmenu={handleContextMenu}
  on:dblclick={handleDoubleClick}
  on:mousedown={handleMouseDown}
  on:mouseup={handleMouseUp}
  on:mouseenter={handleMouseEnter}
  on:mouseleave={() => { handleMouseLeave(); handleMouseLeaveCell(); }}
  on:touchstart={handleTouchStart}
  on:touchend={handleTouchEnd}
  aria-label={ariaLabel}
  tabindex="-1"
>
  {#if isRevealed && isMine}
    <span class="icon mine-icon" aria-hidden="true">💣</span>
  {:else if isFlagged}
    <span class="icon flag-icon" aria-hidden="true">🚩</span>
  {:else if isQuestioned && $settings.questionMarks}
    <span class="icon question-icon" aria-hidden="true">❓</span>
  {:else if isRevealed && cell.adjacentMines > 0}
    <span class="number">{cell.adjacentMines}</span>
  {/if}
</button>

<style>
  .cell {
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    user-select: none;
    transition: all 0.1s ease;
    position: relative;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    color: var(--text-primary);
  }
  
  .cell:not(.revealed) {
    background: var(--cell-hidden-bg);
    border-top: 2px solid var(--cell-hidden-border-top);
    border-left: 2px solid var(--cell-hidden-border-left);
    border-right: 2px solid var(--cell-hidden-border-right);
    border-bottom: 2px solid var(--cell-hidden-border-bottom);
  }
  
  .cell:not(.revealed).pressed,
  .cell:not(.revealed):active {
    border-top: 2px solid var(--cell-hidden-border-bottom);
    border-left: 2px solid var(--cell-hidden-border-bottom);
    border-right: 2px solid var(--cell-hidden-border-top);
    border-bottom: 2px solid var(--cell-hidden-border-top);
  }
  
  .cell.revealed {
    background: var(--cell-revealed-bg);
    border: 1px solid var(--cell-revealed-border);
  }
  
  .cell.mine {
    background: var(--cell-mine-bg);
  }
  
  .cell.selected {
    outline: 2px solid #0066cc;
    outline-offset: -2px;
    z-index: 1;
  }
  
  .cell.highlighted {
    background: var(--highlight-color) !important;
  }
  
  .cell.hint-glow {
    animation: hintPulse 0.5s ease-in-out infinite alternate;
  }
  
  @keyframes hintPulse {
    from { box-shadow: 0 0 5px #4CAF50; }
    to { box-shadow: 0 0 15px #4CAF50, 0 0 25px #4CAF50; }
  }
  
  .icon {
    font-size: 16px;
    line-height: 1;
  }
  
  .number {
    font-weight: bold;
  }
  
  .num-1 { color: var(--num-1); }
  .num-2 { color: var(--num-2); }
  .num-3 { color: var(--num-3); }
  .num-4 { color: var(--num-4); }
  .num-5 { color: var(--num-5); }
  .num-6 { color: var(--num-6); }
  .num-7 { color: var(--num-7); }
  .num-8 { color: var(--num-8); }
  
  @media (max-width: 600px) {
    .cell {
      width: 24px;
      height: 24px;
      font-size: 12px;
    }
    
    .icon {
      font-size: 14px;
    }
  }
</style>
