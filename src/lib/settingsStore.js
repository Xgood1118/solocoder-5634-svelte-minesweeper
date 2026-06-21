import { writable } from 'svelte/store'
import { getSettings, saveSettings } from './storage.js'

function createSettingsStore() {
  const initialSettings = getSettings()
  const { subscribe, set, update } = writable(initialSettings)
  
  function updateSettings(newSettings) {
    update(settings => {
      const merged = { ...settings, ...newSettings }
      saveSettings(merged)
      return merged
    })
  }
  
  function toggleDarkMode() {
    update(settings => {
      const newSettings = { ...settings, darkMode: !settings.darkMode }
      saveSettings(newSettings)
      return newSettings
    })
  }
  
  function setTheme(theme) {
    update(settings => {
      const newSettings = { ...settings, theme }
      saveSettings(newSettings)
      return newSettings
    })
  }
  
  return {
    subscribe,
    updateSettings,
    toggleDarkMode,
    setTheme
  }
}

export const settings = createSettingsStore()
