import { useSyncExternalStore } from 'react'

export type ColorScheme = 'light' | 'dark'

const DARK_QUERY = '(prefers-color-scheme: dark)'

const subscribe = (onChange: () => void) => {
  const mediaQuery = window.matchMedia(DARK_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

const getSnapshot = (): ColorScheme => (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light')

/**
 * @description The color scheme currently on screen, from prefers-color-scheme.
 */
const useColorScheme = () => useSyncExternalStore(subscribe, getSnapshot)

export default useColorScheme
