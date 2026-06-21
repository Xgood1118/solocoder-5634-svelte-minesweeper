<script>
  import { settings } from '$lib/settingsStore.js'
  
  function toggleDarkMode() {
    settings.toggleDarkMode()
  }
  
  function setTheme(theme) {
    settings.setTheme(theme)
  }
  
  function toggleOption(key) {
    settings.updateSettings({ [key]: !$settings[key] })
  }
</script>

<div class="settings-panel">
  <h3 class="panel-title">设置</h3>
  
  <div class="setting-section">
    <h4 class="section-title">视觉风格</h4>
    <div class="theme-buttons">
      <button 
        class="theme-btn {$settings.theme === 'classic' ? 'active' : ''}"
        on:click={() => setTheme('classic')}
        aria-pressed={$settings.theme === 'classic'}
      >
        <span class="theme-icon">🪟</span>
        <span>Win95 经典</span>
      </button>
      <button 
        class="theme-btn {$settings.theme === 'modern' ? 'active' : ''}"
        on:click={() => setTheme('modern')}
        aria-pressed={$settings.theme === 'modern'}
      >
        <span class="theme-icon">✨</span>
        <span>现代扁平</span>
      </button>
    </div>
  </div>
  
  <div class="setting-section">
    <div class="toggle-row">
      <label for="dark-mode">暗黑模式</label>
      <button 
        id="dark-mode"
        class="toggle-btn {$settings.darkMode ? 'active' : ''}"
        on:click={toggleDarkMode}
        role="switch"
        aria-checked={$settings.darkMode}
      >
        <span class="toggle-slider"></span>
        <span class="toggle-label">{$settings.darkMode ? '开' : '关'}</span>
      </button>
    </div>
  </div>
  
  <div class="setting-section">
    <h4 class="section-title">游戏选项</h4>
    
    <div class="toggle-row">
      <label for="question-marks">疑问号标记</label>
      <button 
        id="question-marks"
        class="toggle-btn {$settings.questionMarks ? 'active' : ''}"
        on:click={() => toggleOption('questionMarks')}
        role="switch"
        aria-checked={$settings.questionMarks}
      >
        <span class="toggle-slider"></span>
        <span class="toggle-label">{$settings.questionMarks ? '开' : '关'}</span>
      </button>
    </div>
    
    <div class="toggle-row">
      <label for="hover-highlight">悬停高亮行列</label>
      <button 
        id="hover-highlight"
        class="toggle-btn {$settings.hoverHighlight ? 'active' : ''}"
        on:click={() => toggleOption('hoverHighlight')}
        role="switch"
        aria-checked={$settings.hoverHighlight}
      >
        <span class="toggle-slider"></span>
        <span class="toggle-label">{$settings.hoverHighlight ? '开' : '关'}</span>
      </button>
    </div>
    
    <div class="toggle-row">
      <label for="sound">音效</label>
      <button 
        id="sound"
        class="toggle-btn {$settings.soundEnabled ? 'active' : ''}"
        on:click={() => toggleOption('soundEnabled')}
        role="switch"
        aria-checked={$settings.soundEnabled}
      >
        <span class="toggle-slider"></span>
        <span class="toggle-label">{$settings.soundEnabled ? '开' : '关'}</span>
      </button>
    </div>
  </div>
  
  <div class="setting-section">
    <h4 class="section-title">键盘快捷键</h4>
    <div class="shortcuts">
      <div class="shortcut-row">
        <kbd>↑↓←→</kbd>
        <span>移动选择</span>
      </div>
      <div class="shortcut-row">
        <kbd>空格/回车</kbd>
        <span>点开格子</span>
      </div>
      <div class="shortcut-row">
        <kbd>F</kbd>
        <span>插旗/取消</span>
      </div>
      <div class="shortcut-row">
        <kbd>C</kbd>
        <span>双击加速</span>
      </div>
    </div>
  </div>
</div>

<style>
  .settings-panel {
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
  
  .setting-section {
    margin-bottom: 16px;
  }
  
  .section-title {
    margin: 0 0 8px 0;
    font-size: 14px;
    font-weight: bold;
    color: #333;
  }
  
  .theme-buttons {
    display: flex;
    gap: 8px;
  }
  
  .theme-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 12px 8px;
    border: 2px solid;
    border-color: #ffffff #7b7b7b #7b7b7b #ffffff;
    background: #c0c0c0;
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
  }
  
  .theme-btn.active {
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
    background: #a0a0a0;
  }
  
  .theme-icon {
    font-size: 24px;
  }
  
  .toggle-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #999;
  }
  
  .toggle-row:last-child {
    border-bottom: none;
  }
  
  .toggle-row label {
    font-size: 14px;
    cursor: pointer;
  }
  
  .toggle-btn {
    position: relative;
    width: 60px;
    height: 28px;
    padding: 0;
    border: 2px solid;
    border-color: #7b7b7b #ffffff #ffffff #7b7b7b;
    background: #808080;
    cursor: pointer;
    font-family: inherit;
  }
  
  .toggle-btn.active {
    background: #4CAF50;
  }
  
  .toggle-slider {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 22px;
    height: 22px;
    background: #c0c0c0;
    border: 1px solid #7b7b7b;
    transition: left 0.2s;
  }
  
  .toggle-btn.active .toggle-slider {
    left: 34px;
  }
  
  .toggle-label {
    display: none;
  }
  
  .shortcuts {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  
  .shortcut-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
  }
  
  kbd {
    display: inline-block;
    padding: 2px 6px;
    background: #e0e0e0;
    border: 1px solid #999;
    border-radius: 3px;
    font-family: monospace;
    font-size: 12px;
  }
</style>
