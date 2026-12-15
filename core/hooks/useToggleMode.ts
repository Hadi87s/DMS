import { useTheme } from 'next-themes'
import { useSettings } from './useSettings'

export const useToggleMode = () => {
  const { settings, saveSettings } = useSettings()
  const { setTheme } = useTheme()
  const mode = settings.mode

  const toggleMode = () => {
    const nextMode = mode === 'dark' ? 'light' : 'dark'
    saveSettings({ ...settings, mode: nextMode })
    setTheme(nextMode)
  }

  return { mode, toggleMode }
}
