<script>
  import { game } from '$lib/gameStore.js'
  import { settings } from '$lib/settingsStore.js'
  import Cell from './Cell.svelte'
  
  $: board = $game.board
  $: selectedCell = $game.selectedCell
  $: hoveredCell = $game.hoveredCell
  $: config = $game.config
  
  function isHighlighted(x, y) {
    if (!$settings.hoverHighlight || !hoveredCell) return false
    return hoveredCell.x === x || hoveredCell.y === y
  }
  
  function handleKeyDown(e) {
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault()
        game.moveSelection(0, -1)
        break
      case 'ArrowDown':
        e.preventDefault()
        game.moveSelection(0, 1)
        break
      case 'ArrowLeft':
        e.preventDefault()
        game.moveSelection(-1, 0)
        break
      case 'ArrowRight':
        e.preventDefault()
        game.moveSelection(1, 0)
        break
      case ' ':
      case 'Enter':
        e.preventDefault()
        game.activateSelected()
        break
      case 'f':
      case 'F':
        e.preventDefault()
        game.flagSelected()
        break
      case 'c':
      case 'C':
        e.preventDefault()
        game.chordSelected()
        break
    }
  }
</script>

<div 
  class="board-container"
  on:keydown={handleKeyDown}
  tabindex="0"
  role="grid"
  aria-label="扫雷棋盘"
>
  <div 
    class="board"
    style="--cols: {config.width}; --rows: {config.height};"
  >
    {#each board as row, y}
      {#each row as cell, x}
        <Cell 
          {cell}
          isSelected={selectedCell.x === x && selectedCell.y === y}
          isHighlighted={isHighlighted(x, y)}
        />
      {/each}
    {/each}
  </div>
</div>

<style>
  .board-container {
    display: inline-block;
    outline: none;
  }
  
  .board {
    display: grid;
    grid-template-columns: repeat(var(--cols), 1fr);
    grid-template-rows: repeat(var(--rows), 1fr);
    gap: 1px;
    padding: 8px;
    background: var(--bg-secondary);
    border: 3px solid;
    border-color: var(--border-dark) var(--border-light) var(--border-light) var(--border-dark);
  }
  
  @media (max-width: 600px) {
    .board {
      padding: 4px;
      gap: 0.5px;
    }
  }
</style>
