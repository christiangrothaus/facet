import theme from './theme'

export const media = {
  window: `@media (min-width: ${theme.breakpoints.window})`,
  // Equivalent of Tailwind's `not-window:` variant
  notWindow: `@media not all and (min-width: ${theme.breakpoints.window})`
}
