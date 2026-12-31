import styled, { css } from 'styled-components'
import { space, spin, theme } from '../../styles'

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral'

const TONE_COLORS: Record<StatusTone, string> = {
  success: theme.colors.success[40],
  warning: theme.colors.warning[60],
  danger: theme.colors.danger[60],
  neutral: theme.colors.neutral[50]
}

export const StyledStatusPill = styled.span<{
  $tone: StatusTone
  $pending: boolean
}>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${space(1.5)};
  padding: 0 ${space(2)};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.full};
  background-color: ${theme.colors.well};
  color: ${({ $tone }) => TONE_COLORS[$tone]};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: 1.25rem;
  white-space: nowrap;

  &::before {
    content: '';
    flex-shrink: 0;
    width: 0.4rem;
    height: 0.4rem;
    border-radius: ${theme.radii.full};
    background-color: ${({ $tone }) => TONE_COLORS[$tone]};
  }

  /* While pending, the dot becomes a spinning ring */
  ${({ $pending }) =>
    $pending &&
    css`
      &::before {
        width: 0.5rem;
        height: 0.5rem;
        border: 1.5px solid currentColor;
        border-top-color: transparent;
        background-color: transparent;
        ${spin}
      }
    `}
`
