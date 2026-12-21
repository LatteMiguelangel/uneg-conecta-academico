import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY, useTheme } from './useTheme'

describe('useTheme', () => {
  it('starts from the theme already applied to the document', () => {
    document.documentElement.dataset.theme = 'dark'
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
  })

  it('falls back to light when the document has no theme', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
  })

  it('applies and remembers the chosen theme', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('dark'))
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('keeps every consumer in step', () => {
    const first = renderHook(() => useTheme())
    const second = renderHook(() => useTheme())
    act(() => first.result.current.setTheme('dark'))
    expect(second.result.current.theme).toBe('dark')
  })

  it('still switches when the browser blocks storage', () => {
    vi.stubGlobal('localStorage', {
      setItem() {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    try {
      const { result } = renderHook(() => useTheme())
      act(() => result.current.setTheme('dark'))
      expect(result.current.theme).toBe('dark')
      expect(document.documentElement.dataset.theme).toBe('dark')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('toggles between light and dark', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.toggleTheme())
    expect(result.current.theme).toBe('dark')
    act(() => result.current.toggleTheme())
    expect(result.current.theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
