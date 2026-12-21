import { useCallback, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

// Must match the key read by the inline script in index.html, which applies the theme before first paint.
export const THEME_STORAGE_KEY = 'uneg-conecta-theme'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next)
  } catch {
    // Storage can be blocked by the browser; the theme still applies for this visit.
  }
  for (const listener of listeners) listener()
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, currentTheme)
  const toggleTheme = useCallback(() => applyTheme(currentTheme() === 'dark' ? 'light' : 'dark'), [])
  return { theme, setTheme: applyTheme, toggleTheme }
}
